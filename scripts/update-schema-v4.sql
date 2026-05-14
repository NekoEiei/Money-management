-- Neon Street Money — Database Update v4
-- Features: Multi-account, Transfers, CSV export support
-- Safe to re-run.

USE neon_money;

-- 1. Accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('cash', 'bank', 'credit', 'ewallet', 'investment', 'other') DEFAULT 'bank',
  icon VARCHAR(50) DEFAULT 'Wallet',
  color VARCHAR(20) DEFAULT '#bc13fe',
  opening_balance DECIMAL(15,2) DEFAULT 0,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_account_user (user_id, is_archived)
);

-- 2. Add transactions.account_id
SET @col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE table_schema = DATABASE() AND table_name = 'transactions' AND column_name = 'account_id');
SET @ddl := IF(@col = 0, 'ALTER TABLE transactions ADD COLUMN account_id INT NULL', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3. Add transactions.transfer_group_id
SET @col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE table_schema = DATABASE() AND table_name = 'transactions' AND column_name = 'transfer_group_id');
SET @ddl := IF(@col = 0, 'ALTER TABLE transactions ADD COLUMN transfer_group_id VARCHAR(36) NULL', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4. Add recurring_transactions.account_id
SET @col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE table_schema = DATABASE() AND table_name = 'recurring_transactions' AND column_name = 'account_id');
SET @ddl := IF(@col = 0, 'ALTER TABLE recurring_transactions ADD COLUMN account_id INT NULL', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 5. Indexes on new columns
SET @idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE table_schema = DATABASE() AND table_name = 'transactions' AND index_name = 'idx_tx_account');
SET @ddl := IF(@idx = 0, 'CREATE INDEX idx_tx_account ON transactions (account_id)', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE table_schema = DATABASE() AND table_name = 'transactions' AND index_name = 'idx_tx_transfer_group');
SET @ddl := IF(@idx = 0, 'CREATE INDEX idx_tx_transfer_group ON transactions (transfer_group_id)', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE table_schema = DATABASE() AND table_name = 'recurring_transactions' AND index_name = 'idx_recurring_account');
SET @ddl := IF(@idx = 0, 'CREATE INDEX idx_recurring_account ON recurring_transactions (account_id)', 'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 6. Default account for every user that lacks one
INSERT INTO accounts (user_id, name, type, icon, color, opening_balance)
SELECT u.id, 'บัญชีหลัก', 'bank', 'Wallet', '#bc13fe', 0
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM accounts a WHERE a.user_id = u.id);

-- 7. Backfill account_id on existing rows
UPDATE transactions t
JOIN (SELECT user_id, MIN(id) AS aid FROM accounts GROUP BY user_id) a ON a.user_id = t.user_id
SET t.account_id = a.aid
WHERE t.account_id IS NULL;

UPDATE recurring_transactions r
JOIN (SELECT user_id, MIN(id) AS aid FROM accounts GROUP BY user_id) a ON a.user_id = r.user_id
SET r.account_id = a.aid
WHERE r.account_id IS NULL;

-- 8. Foreign keys (skip if already present)
SET @fk := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE table_schema = DATABASE() AND table_name = 'transactions'
    AND constraint_type = 'FOREIGN KEY' AND constraint_name = 'fk_tx_account');
SET @ddl := IF(@fk = 0,
  'ALTER TABLE transactions ADD CONSTRAINT fk_tx_account FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE SET NULL',
  'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @fk := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE table_schema = DATABASE() AND table_name = 'recurring_transactions'
    AND constraint_type = 'FOREIGN KEY' AND constraint_name = 'fk_recurring_account');
SET @ddl := IF(@fk = 0,
  'ALTER TABLE recurring_transactions ADD CONSTRAINT fk_recurring_account FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE SET NULL',
  'SELECT 1');
PREPARE stmt FROM @ddl; EXECUTE stmt; DEALLOCATE PREPARE stmt;
