-- Neon Street Money — Seed Test Accounts
-- Password for both accounts: Admin3355
-- Run: mysql -u root -p neon_money < scripts/seed-test-users.sql

USE neon_money;

INSERT IGNORE INTO users (name, email, password_hash) VALUES
('Dung Admin',  'dungadmin@gmail.com',  '$2a$10$doYX9.mmZOZ3bkIWYy.a8.V5ia1BuzoFLxNlQ5600e8.osuBGPPsa'),
('Mimiw Admin', 'mimiwadmin@gmail.com', '$2a$10$fTJoVnPj3XUGUmy.R7NcMuiMSgA8or74zoKB/kPWSih7yYJPRwaFa');

-- Seed default categories for each new user (only if user has no categories yet)
INSERT INTO categories (user_id, name, type, icon, color)
SELECT u.id, x.name, x.type, x.icon, x.color
FROM users u
CROSS JOIN (
  SELECT 'เงินเดือน' AS name, 'income'  AS type, 'Briefcase'  AS icon, '#10b981' AS color UNION ALL
  SELECT 'รายได้เสริม',       'income',  'Lightbulb',  '#06b6d4' UNION ALL
  SELECT 'ลงทุน',             'income',  'TrendingUp', '#8b5cf6' UNION ALL
  SELECT 'อาหาร',             'expense', 'Utensils',   '#f59e0b' UNION ALL
  SELECT 'เดินทาง',           'expense', 'Car',        '#ef4444' UNION ALL
  SELECT 'ช้อปปิ้ง',          'expense', 'ShoppingBag','#ec4899' UNION ALL
  SELECT 'ที่พัก',            'expense', 'Home',       '#6366f1' UNION ALL
  SELECT 'สุขภาพ',            'expense', 'Hospital',   '#14b8a6' UNION ALL
  SELECT 'บันเทิง',           'expense', 'Gamepad2',   '#f97316' UNION ALL
  SELECT 'อื่นๆ',              'expense', 'Package',    '#9ea3b0'
) x
WHERE u.email IN ('dungadmin@gmail.com', 'mimiwadmin@gmail.com')
  AND NOT EXISTS (
    SELECT 1 FROM categories c WHERE c.user_id = u.id
  );
