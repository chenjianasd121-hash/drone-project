ALTER TABLE user_account
  ADD COLUMN phone VARCHAR(11) COLLATE utf8mb4_bin NULL AFTER username,
  ADD CONSTRAINT uk_user_account_phone UNIQUE (phone),
  ADD CONSTRAINT chk_user_account_phone
    CHECK (phone IS NULL OR REGEXP_LIKE(phone, '^1[3-9][0-9]{9}$', 'c'));
