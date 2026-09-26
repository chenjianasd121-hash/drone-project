ALTER TABLE user_account
  ADD COLUMN version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE delivery_station
  ADD COLUMN updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE delivery_node
  ADD COLUMN station_id VARCHAR(64) COLLATE utf8mb4_bin NULL AFTER node_id,
  ADD COLUMN location_description VARCHAR(300) NULL,
  ADD COLUMN node_type VARCHAR(40) NULL,
  ADD COLUMN area_length_mm DECIMAL(12,2) NULL,
  ADD COLUMN area_width_mm DECIMAL(12,2) NULL,
  ADD COLUMN max_payload_kg DECIMAL(10,3) NULL,
  ADD COLUMN safety_radius_m DECIMAL(10,2) NULL,
  ADD COLUMN remark VARCHAR(500) NULL,
  ADD COLUMN updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN version BIGINT NOT NULL DEFAULT 0;

-- Only inherit an unambiguous historical route. Unused or ambiguous legacy nodes
-- remain unassigned rather than being silently attached to an arbitrary station.
UPDATE delivery_node n
JOIN (
  SELECT node_id, MIN(station_id) AS station_id
  FROM delivery_order
  GROUP BY node_id
  HAVING COUNT(DISTINCT station_id) = 1
) r ON r.node_id = n.node_id
SET n.station_id = r.station_id
WHERE n.station_id IS NULL;

ALTER TABLE delivery_node
  ADD CONSTRAINT fk_delivery_node_station FOREIGN KEY (station_id) REFERENCES delivery_station(station_id),
  ADD INDEX node_station_status(station_id, status, node_id);

ALTER TABLE drone
  ADD COLUMN serial_number VARCHAR(100) COLLATE utf8mb4_bin NULL,
  ADD COLUMN device_source VARCHAR(20) NOT NULL DEFAULT 'SIMULATION',
  ADD COLUMN station_id VARCHAR(64) COLLATE utf8mb4_bin NULL,
  ADD COLUMN max_payload_kg DECIMAL(10,3) NULL,
  ADD COLUMN endurance_minutes BIGINT NULL,
  ADD COLUMN max_range_km DECIMAL(10,2) NULL,
  ADD COLUMN business_purpose VARCHAR(300) NULL,
  ADD COLUMN remark VARCHAR(500) NULL,
  ADD COLUMN updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN version BIGINT NOT NULL DEFAULT 0,
  ADD CONSTRAINT uk_drone_serial_number UNIQUE (serial_number),
  ADD CONSTRAINT fk_drone_station FOREIGN KEY (station_id) REFERENCES delivery_station(station_id);

ALTER TABLE drone_agent
  MODIFY drone_id VARCHAR(64) COLLATE utf8mb4_bin NULL,
  ADD COLUMN agent_name VARCHAR(100) NULL AFTER agent_id,
  ADD COLUMN agent_identifier VARCHAR(100) COLLATE utf8mb4_bin NULL,
  ADD COLUMN agent_type VARCHAR(20) NOT NULL DEFAULT 'SIMULATION',
  ADD COLUMN protocol VARCHAR(40) NULL,
  ADD COLUMN remark VARCHAR(500) NULL,
  ADD COLUMN updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN version BIGINT NOT NULL DEFAULT 0,
  ADD CONSTRAINT uk_drone_agent_identifier UNIQUE (agent_identifier);

UPDATE drone_agent SET agent_name = agent_id WHERE agent_name IS NULL;
ALTER TABLE drone_agent MODIFY agent_name VARCHAR(100) NOT NULL;

ALTER TABLE audit_log
  ADD COLUMN module VARCHAR(40) NOT NULL DEFAULT 'BUSINESS',
  ADD COLUMN level VARCHAR(16) NOT NULL DEFAULT 'INFO',
  ADD COLUMN result VARCHAR(16) NOT NULL DEFAULT 'SUCCESS',
  ADD COLUMN source_ip VARCHAR(64) NULL,
  ADD COLUMN details VARCHAR(1000) NULL,
  ADD INDEX audit_time_actor(occurred_at, actor_id, audit_id);

CREATE TABLE operator_application (
  application_id VARCHAR(64) COLLATE utf8mb4_bin PRIMARY KEY,
  user_id VARCHAR(64) COLLATE utf8mb4_bin NULL,
  applicant_name VARCHAR(100) NOT NULL,
  phone VARCHAR(11) COLLATE utf8mb4_bin NOT NULL,
  station_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
  statement VARCHAR(500) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  invitation_code_verified BOOLEAN NOT NULL DEFAULT FALSE,
  reviewed_by VARCHAR(64) COLLATE utf8mb4_bin NULL,
  review_reason VARCHAR(500) NULL,
  reviewed_at DATETIME(3) NULL,
  version BIGINT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_operator_application_user FOREIGN KEY (user_id) REFERENCES user_account(user_id),
  CONSTRAINT fk_operator_application_station FOREIGN KEY (station_id) REFERENCES delivery_station(station_id),
  INDEX operator_application_status_time(status, created_at, application_id)
);

CREATE TABLE admin_setting (
  section_key VARCHAR(32) COLLATE utf8mb4_bin PRIMARY KEY,
  value_json JSON NOT NULL,
  version BIGINT NOT NULL DEFAULT 0,
  updated_by VARCHAR(64) COLLATE utf8mb4_bin NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

INSERT INTO admin_setting(section_key, value_json)
VALUES
  ('basic', JSON_OBJECT()),
  ('delivery', JSON_OBJECT()),
  ('notifications', JSON_OBJECT()),
  ('security', JSON_OBJECT()),
  ('data', JSON_OBJECT());
