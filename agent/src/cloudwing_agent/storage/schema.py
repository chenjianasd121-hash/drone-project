"""Ordered SQLite migrations. user_version is advanced in the same transaction."""

MIGRATIONS = (
    (
        "CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
        """CREATE TABLE missions (
            mission_id TEXT PRIMARY KEY, snapshot_json TEXT NOT NULL,
            envelope_json TEXT NOT NULL, status TEXT NOT NULL, version INTEGER NOT NULL,
            last_event_sequence INTEGER NOT NULL, active_slot INTEGER UNIQUE
                CHECK(active_slot IS NULL OR active_slot=1),
            reconciliation_required INTEGER NOT NULL DEFAULT 0
        )""",
        """CREATE TABLE mission_events (
            event_id TEXT PRIMARY KEY, mission_id TEXT NOT NULL REFERENCES missions(mission_id),
            sequence INTEGER NOT NULL, event_json TEXT NOT NULL, UNIQUE(mission_id, sequence)
        )""",
        """CREATE TABLE commands (
            command_id TEXT PRIMARY KEY, mission_id TEXT, envelope_json TEXT NOT NULL,
            status TEXT NOT NULL, result_json TEXT NOT NULL
        )""",
        """CREATE TABLE received_messages (
            message_id TEXT PRIMARY KEY, command_id TEXT NOT NULL REFERENCES commands(command_id),
            envelope_json TEXT NOT NULL, received_at TEXT NOT NULL
        )""",
        """CREATE TABLE delivery_attempts (
            idempotency_key TEXT PRIMARY KEY, mission_id TEXT NOT NULL UNIQUE
                REFERENCES missions(mission_id), attempted_at TEXT NOT NULL,
            outcome TEXT NOT NULL, result_json TEXT
        )""",
        """CREATE TABLE outbox (
            outbox_id INTEGER PRIMARY KEY AUTOINCREMENT, message_id TEXT NOT NULL UNIQUE,
            envelope_json TEXT NOT NULL, published_at TEXT
        )""",
        "CREATE INDEX pending_outbox ON outbox(published_at, outbox_id)",
        """CREATE TRIGGER immutable_events_update BEFORE UPDATE ON mission_events
            BEGIN SELECT RAISE(ABORT, 'mission events are immutable'); END""",
        """CREATE TRIGGER immutable_events_delete BEFORE DELETE ON mission_events
            BEGIN SELECT RAISE(ABORT, 'mission events are immutable'); END""",
    ),
    (
        """CREATE TABLE latest_outbox (
            topic TEXT PRIMARY KEY, message_id TEXT NOT NULL UNIQUE,
            envelope_json TEXT NOT NULL
        )""",
    ),
)
