CREATE TABLE coordination_lock (
  lock_id INT PRIMARY KEY
);
INSERT INTO coordination_lock(lock_id) VALUES (1);
CREATE TABLE user_account (
  user_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  username VARCHAR(100) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  role_code VARCHAR(20) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE delivery_station (
  station_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  station_name VARCHAR(100) NOT NULL,
  latitude_deg DECIMAL(10,7) NOT NULL CHECK (latitude_deg BETWEEN -90 AND 90),
  longitude_deg DECIMAL(10,7) NOT NULL CHECK (longitude_deg BETWEEN -180 AND 180),
  status VARCHAR(20) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE delivery_node (
  node_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  node_name VARCHAR(100) NOT NULL,
  latitude_deg DECIMAL(10,7) NOT NULL CHECK (latitude_deg BETWEEN -90 AND 90),
  longitude_deg DECIMAL(10,7) NOT NULL CHECK (longitude_deg BETWEEN -180 AND 180),
  april_tag_id BIGINT NOT NULL UNIQUE CHECK (april_tag_id >= 0),
  status VARCHAR(20) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE drone (
  drone_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  drone_name VARCHAR(100) NOT NULL,
  model VARCHAR(100),
  flight_controller_type VARCHAR(100) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE drone_agent (
  agent_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  drone_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  agent_version VARCHAR(64) NOT NULL,
  config_version VARCHAR(64) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'OFFLINE',
  active_mission_id VARCHAR(64) COLLATE utf8mb4_bin,
  last_heartbeat_at DATETIME(3),
  heartbeat_valid_until DATETIME(3),
  health_at DATETIME(3),
  is_healthy BOOLEAN NOT NULL DEFAULT FALSE,
  is_reconciliation_required BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (drone_id) REFERENCES drone(drone_id)
);
CREATE TABLE delivery_order (
  order_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  order_no VARCHAR(64) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  user_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  station_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  node_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  recipient_name VARCHAR(100) NOT NULL,
  recipient_phone VARCHAR(32) NOT NULL,
  package_name VARCHAR(200) NOT NULL,
  package_type VARCHAR(64) NOT NULL,
  package_quantity BIGINT NOT NULL CHECK (package_quantity > 0),
  package_weight_kg DECIMAL(10,3) NOT NULL CHECK (package_weight_kg > 0),
  remark VARCHAR(500),
  status VARCHAR(24) NOT NULL,
  active_mission_id VARCHAR(64) COLLATE utf8mb4_bin,
  version BIGINT NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES user_account(user_id),
  FOREIGN KEY (station_id) REFERENCES delivery_station(station_id),
  FOREIGN KEY (node_id) REFERENCES delivery_node(node_id),
  INDEX order_user_time(user_id, created_at, order_id),
  INDEX order_status_time(status, created_at, order_id)
);
CREATE TABLE mission (
  mission_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  order_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  user_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  drone_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  agent_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  status VARCHAR(24) NOT NULL,
  target_latitude_deg DECIMAL(10,7) NOT NULL,
  target_longitude_deg DECIMAL(10,7) NOT NULL,
  target_april_tag_id BIGINT NOT NULL,
  config_version VARCHAR(64) NOT NULL,
  last_event_sequence BIGINT NOT NULL,
  version BIGINT NOT NULL,
  frozen_snapshot JSON NOT NULL,
  reported_snapshot JSON,
  start_command_id VARCHAR(64) COLLATE utf8mb4_bin,
  is_reconciliation_required BOOLEAN NOT NULL DEFAULT FALSE,
  has_event_gap BOOLEAN NOT NULL DEFAULT FALSE,
  query_requested BOOLEAN NOT NULL DEFAULT FALSE,
  active_order_key VARCHAR(64) COLLATE utf8mb4_bin UNIQUE,
  active_drone_key VARCHAR(64) COLLATE utf8mb4_bin UNIQUE,
  active_agent_key VARCHAR(64) COLLATE utf8mb4_bin UNIQUE,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES delivery_order(order_id),
  FOREIGN KEY (agent_id) REFERENCES drone_agent(agent_id),
  FOREIGN KEY (drone_id) REFERENCES drone(drone_id),
  CONSTRAINT mission_active_keys CHECK (
    (active_order_key IS NULL AND active_drone_key IS NULL AND active_agent_key IS NULL AND is_reconciliation_required=FALSE)
    OR (active_order_key=order_id AND active_drone_key=drone_id AND active_agent_key=agent_id
      AND active_order_key IS NOT NULL AND active_drone_key IS NOT NULL AND active_agent_key IS NOT NULL)
  ),
  INDEX mission_user_time(user_id, created_at, mission_id)
);
CREATE TABLE command (
  command_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  mission_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  agent_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  drone_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  message_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  command_type VARCHAR(24) NOT NULL,
  status VARCHAR(24) NOT NULL,
  error_code VARCHAR(100),
  message VARCHAR(500) NOT NULL,
  issued_at DATETIME(3) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  result_payload JSON,
  FOREIGN KEY (mission_id) REFERENCES mission(mission_id),
  INDEX command_mission(mission_id, issued_at)
);
CREATE TABLE command_outbox (
  message_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  command_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  envelope_json JSON NOT NULL,
  delivery_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  attempts INT NOT NULL DEFAULT 0,
  attempted_at DATETIME(3),
  published_at DATETIME(3),
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (command_id) REFERENCES command(command_id),
  INDEX outbox_pending(delivery_status, created_at)
);
CREATE TABLE message_inbox (
  message_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  message_type VARCHAR(64) NOT NULL,
  agent_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  topic VARCHAR(300) NOT NULL,
  payload_hash CHAR(64) NOT NULL,
  envelope_json JSON NOT NULL,
  received_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE mission_event (
  event_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  mission_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  sequence BIGINT NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  from_state VARCHAR(24),
  to_state VARCHAR(24),
  reason VARCHAR(500),
  occurred_at DATETIME(3) NOT NULL,
  source VARCHAR(20) NOT NULL,
  is_simulated BOOLEAN NOT NULL,
  message_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE (mission_id, sequence),
  FOREIGN KEY (mission_id) REFERENCES mission(mission_id),
  FOREIGN KEY (message_id) REFERENCES message_inbox(message_id)
);
CREATE TABLE delivery_event (
  delivery_event_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  mission_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  command_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  event_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  idempotency_key VARCHAR(100) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  evidence_type VARCHAR(64) NOT NULL,
  status VARCHAR(24) NOT NULL,
  occurred_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (event_id) REFERENCES mission_event(event_id)
);
CREATE TABLE telemetry_latest (
  drone_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  payload_json JSON NOT NULL,
  captured_at DATETIME(3) NOT NULL,
  received_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE track_point (
  track_point_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  mission_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  drone_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  latitude_deg DECIMAL(10,7) NOT NULL,
  longitude_deg DECIMAL(10,7) NOT NULL,
  relative_altitude_m DECIMAL(12,3),
  heading_deg DECIMAL(10,3),
  captured_at DATETIME(3) NOT NULL,
  is_simulated BOOLEAN NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE (mission_id, captured_at),
  INDEX track_window(mission_id, captured_at, track_point_id)
);
CREATE TABLE http_idempotency (
  scope_hash CHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  request_hash CHAR(64) NOT NULL,
  response_json JSON,
  http_status INT NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE audit_log (
  audit_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  actor_id VARCHAR(64) NOT NULL,
  action VARCHAR(100) NOT NULL,
  target_id VARCHAR(64) NOT NULL,
  occurred_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
