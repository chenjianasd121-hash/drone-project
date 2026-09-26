CREATE TABLE ops_exception_telemetry (
  mission_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  drone_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  agent_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  message_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  payload_json JSON NOT NULL,
  captured_at DATETIME(3) NOT NULL,
  FOREIGN KEY (mission_id) REFERENCES mission(mission_id),
  FOREIGN KEY (message_id) REFERENCES message_inbox(message_id)
);
