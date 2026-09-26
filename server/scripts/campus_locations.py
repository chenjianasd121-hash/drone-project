"""Append verified campus demo locations; never overwrite stations, nodes or orders."""
import argparse
import json
from decimal import Decimal
from local import ROOT, db, settings


def seed_campus(config):
    source = json.loads((ROOT / "server/fixtures/campus-locations.json").read_text(encoding="utf-8"), parse_float=Decimal)
    if source["coordinate_system"] != "WGS84" or source["use"] != "SIMULATION_ONLY_POI_PREVIEW_NOT_SURVEYED_FLIGHT_SITE":
        raise ValueError("Invalid campus fixture")
    station, node = source["station"], source["node"]
    with db(config, migration=True) as connection:
        connection.begin()
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT station_name,longitude_deg,latitude_deg,status FROM delivery_station WHERE station_id=%s FOR UPDATE", (station["station_id"],))
                existing = cursor.fetchone()
                expected = (station["station_name"], station["longitude_deg"], station["latitude_deg"], "ENABLED")
                if existing and existing != expected:
                    raise ValueError("Campus station already exists with different data; refusing overwrite")
                if not existing:
                    cursor.execute("INSERT INTO delivery_station(station_id,station_name,longitude_deg,latitude_deg,status) VALUES (%s,%s,%s,%s,'ENABLED')", (station["station_id"], *expected[:3]))
                cursor.execute("SELECT node_name,longitude_deg,latitude_deg,status,april_tag_id FROM delivery_node WHERE node_id=%s FOR UPDATE", (node["node_id"],))
                existing_node = cursor.fetchone()
                expected_node = (node["node_name"], node["longitude_deg"], node["latitude_deg"], "ENABLED")
                if existing_node and existing_node[:4] != expected_node:
                    raise ValueError("Campus node already exists with different data; refusing overwrite")
                if not existing_node:
                    tag = node["simulation_april_tag_id"]
                    cursor.execute("SELECT april_tag_id FROM delivery_node WHERE april_tag_id=%s", (tag,))
                    if cursor.fetchone():
                        raise ValueError("Campus simulation tag is already assigned; refusing to reuse")
                    cursor.execute("INSERT INTO delivery_node(node_id,station_id,node_name,longitude_deg,latitude_deg,april_tag_id,status) VALUES (%s,%s,%s,%s,%s,%s,'ENABLED')", (node["node_id"], station["station_id"], *expected_node[:3], tag))
            connection.commit()
        except Exception:
            connection.rollback()
            raise
    print("Campus simulation locations available:", station["station_id"], node["node_id"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--database", default="cloudwing")
    args = parser.parse_args()
    seed_campus(settings(args.database))
