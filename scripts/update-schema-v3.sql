-- Neon Street Money — Database Update v3
-- Performance: add composite + supporting indexes for the hot query paths.
-- Safe to re-run: each statement is wrapped in a procedure that checks INFORMATION_SCHEMA.

USE neon_money;

DROP PROCEDURE IF EXISTS add_index_if_missing;
DELIMITER //
CREATE PROCEDURE add_index_if_missing(
  IN tbl VARCHAR(64),
  IN idx VARCHAR(64),
  IN cols VARCHAR(255)
)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS
    WHERE table_schema = DATABASE() AND table_name = tbl AND index_name = idx
  ) THEN
    SET @ddl = CONCAT('CREATE INDEX ', idx, ' ON ', tbl, ' (', cols, ')');
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END //
DELIMITER ;

-- Hot path: WHERE user_id = ? AND transaction_date BETWEEN ... ORDER BY transaction_date DESC
CALL add_index_if_missing('transactions', 'idx_tx_user_date', 'user_id, transaction_date');

-- Filter by user + type (income/expense summaries)
CALL add_index_if_missing('transactions', 'idx_tx_user_type_date', 'user_id, type, transaction_date');

-- Category aggregation joins
CALL add_index_if_missing('transactions', 'idx_tx_category_date', 'category_id, transaction_date');

-- Categories scoped per user
CALL add_index_if_missing('categories', 'idx_cat_user', 'user_id');
CALL add_index_if_missing('categories', 'idx_cat_user_type', 'user_id, type');

-- Saving goals scoped per user + ordered by target_date
CALL add_index_if_missing('saving_goals', 'idx_goal_user_date', 'user_id, target_date');

-- Budgets lookup per user
CALL add_index_if_missing('budgets', 'idx_budget_user', 'user_id');
CALL add_index_if_missing('budgets', 'idx_budget_category', 'category_id');

-- Recurring: due-item scan (user + active + next_date)
CALL add_index_if_missing('recurring_transactions', 'idx_recurring_user_active_next', 'user_id, is_active, next_date');
CALL add_index_if_missing('recurring_transactions', 'idx_recurring_category', 'category_id');

DROP PROCEDURE add_index_if_missing;
