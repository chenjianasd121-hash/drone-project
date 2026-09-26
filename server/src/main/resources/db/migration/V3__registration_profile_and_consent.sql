ALTER TABLE user_account
  ADD COLUMN preferred_node_id VARCHAR(64) COLLATE utf8mb4_bin NULL,
  ADD COLUMN station_id VARCHAR(64) COLLATE utf8mb4_bin NULL,
  ADD COLUMN terms_version VARCHAR(32) NULL,
  ADD COLUMN privacy_version VARCHAR(32) NULL,
  ADD COLUMN terms_accepted_at DATETIME(3) NULL,
  ADD CONSTRAINT fk_user_preferred_node FOREIGN KEY (preferred_node_id) REFERENCES delivery_node(node_id),
  ADD CONSTRAINT fk_user_station FOREIGN KEY (station_id) REFERENCES delivery_station(station_id);
