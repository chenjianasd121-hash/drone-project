"""Offline contract/export regression tests; no application, DB or broker is started."""

from __future__ import annotations

import copy
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export_api


class ApiExportTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = export_api.build_bundle()

    def test_export_is_deterministic(self):
        self.assertEqual(self.bundle, export_api.build_bundle())

    def test_generated_artifacts_match_sources(self):
        export_api.export(check=True)

    def test_all_source_operations_are_exported(self):
        original = export_api.read_json(export_api.SOURCE)
        self.assertEqual(set(original["paths"]), set(self.bundle["paths"]))
        self.assertEqual(len(list(export_api.operations(original))), 27)
        self.assertEqual(original["paths"]["/auth/captcha"]["get"]["operationId"], "getLoginCaptcha")

    def test_nested_local_and_external_refs_are_resolved(self):
        export_api.validate_bundle(self.bundle)
        schemas = self.bundle["components"]["schemas"]
        command = schemas["CommandSummary"]["properties"]
        spec = export_api.resolve(self.bundle, command["command_type"])
        self.assertEqual(spec["enum"], ["MISSION_START", "MISSION_ABORT", "STATE_QUERY"])
        station = schemas["StationCreateRequest"]["properties"]
        self.assertEqual(export_api.resolve(self.bundle, station["latitude_deg"])["minimum"], -90)

    def test_order_version_and_page_envelope(self):
        schemas = self.bundle["components"]["schemas"]
        self.assertIn("version", schemas["OrderSummary"]["required"])
        self.assertEqual(
            set(schemas["OrderPage"]["properties"]),
            {
                "items",
                "page_no",
                "page_size",
                "total",
                "total_pages",
            },
        )

    def test_command_acceptance_is_not_mission_completion(self):
        for action in ("start", "abort"):
            response = self.bundle["paths"][f"/missions/{{mission_id}}/{action}"]["post"][
                "responses"
            ]["202"]
            self.assertEqual(
                response["content"]["application/json"]["schema"]["$ref"],
                "#/components/schemas/CommandSummary",
            )
            self.assertIn("Location", response["headers"])

    def test_service_account_registration_and_drop_are_not_exposed(self):
        paths = self.bundle["paths"]
        self.assertFalse(any(("register" in p and p != "/auth/register") or "drop" in p for p in paths))
        role = self.bundle["components"]["schemas"]["RegistrationRequest"]["properties"]["role"]
        self.assertEqual(role["enum"], ["USER", "OPERATOR"])
        self.assertEqual(paths["/missions/{mission_id}/start"]["post"]["x-roles"], ["OPERATOR"])

    def test_document_contains_all_operations(self):
        document = export_api.render_document(self.bundle)
        for path, method, _ in export_api.operations(self.bundle):
            self.assertIn(f"`{method.upper()} /api/v1{path}`", document)
        self.assertIn("当前未定义/未实现的范围", document)

    def test_dangling_reference_fails(self):
        broken = copy.deepcopy(self.bundle)
        broken["paths"]["/orders"]["get"]["responses"]["200"]["content"]["application/json"][
            "schema"
        ] = {"$ref": "#/components/schemas/Missing"}
        with self.assertRaises(KeyError):
            export_api.validate_bundle(broken)

    def test_path_parameter_mismatch_fails(self):
        broken = copy.deepcopy(self.bundle)
        broken["paths"]["/commands/{command_id}"]["get"]["parameters"] = []
        with self.assertRaisesRegex(ValueError, "path parameters"):
            export_api.validate_bundle(broken)

    def test_missing_idempotency_header_fails(self):
        broken = copy.deepcopy(self.bundle)
        broken["paths"]["/orders"]["post"]["parameters"] = []
        with self.assertRaisesRegex(ValueError, "idempotency"):
            export_api.validate_bundle(broken)

    def test_network_reference_is_not_fetched(self):
        original = export_api.read_json(export_api.SOURCE)
        original["paths"]["/orders"]["get"]["responses"]["200"]["content"]["application/json"][
            "schema"
        ] = {"$ref": "https://example.invalid/schema.json"}
        real_read = export_api.read_json
        with (
            patch.object(
                export_api,
                "read_json",
                side_effect=lambda path: original if path == export_api.SOURCE else real_read(path),
            ),
            self.assertRaisesRegex(ValueError, "network"),
        ):
            export_api.build_bundle()

    def test_artifact_drift_is_rejected(self):
        real_read = Path.read_text

        def stale(path, *args, **kwargs):
            return "stale" if path == export_api.DOCUMENT else real_read(path, *args, **kwargs)

        with patch.object(Path, "read_text", stale), self.assertRaisesRegex(ValueError, "stale"):
            export_api.export(check=True)


if __name__ == "__main__":
    unittest.main()
