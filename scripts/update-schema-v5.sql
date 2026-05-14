-- Neon Street Money — Database Update v5
-- Features: Goal-linked transactions, Multi-currency, Attachments, Notifications
-- Safe to re-run.

USE neon_money;

-- 1. users.default_currency
SET @col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'default_currency');
SET @ddl := IF(@col = 0,
  "ALTER TABLE users ADD COLUMN default_currency VARCHAR(3) NOT NULL DEFAULT 'THB'",
  'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2. accounts.currency
SET @col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE table_schema = DATABASE() AND table_name = 'accounts' AND column_name = 'currency');
SET @ddl := IF(@col = 0,
  "ALTER TABLE accounts ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT 'THB'",
  'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3. transactions.goal_id
SET @col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE table_schema = DATABASE() AND table_name = 'transactions' AND column_name = 'goal_id');
SET @ddl := IF(@col = 0, 'ALTER TABLE transactions ADD COLUMN goal_id INT NULL', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE table_schema = DATABASE() AND table_name = 'transactions' AND index_name = 'idx_tx_goal');
SET @ddl := IF(@idx = 0, 'CREATE INDEX idx_tx_goal ON transactions (goal_id)', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @fk := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE table_schema = DATABASE() AND table_name = 'transactions'
    AND constraint_type = 'FOREIGN KEY' AND constraint_name = 'fk_tx_goal');
SET @ddl := IF(@fk = 0,
  'ALTER TABLE transactions ADD CONSTRAINT fk_tx_goal FOREIGN KEY (goal_id) REFERENCES saving_goals(id) ON DELETE SET NULL',
  'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4. Attachments table
CREATE TABLE IF NOT EXISTS attachments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  transaction_id INT NOT NULL,
  storage_key VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  INDEX idx_attach_tx (transaction_id),
  INDEX idx_attach_user (user_id)
);

-- 5. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(150) NOT NULL,
  message VARCHAR(500),
  related_id INT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user_read (user_id, is_read, created_at),
  INDEX idx_notif_dedupe (user_id, type, related_id)
);
