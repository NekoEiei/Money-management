-- Neon Street Money — Database Update v2
-- Features: Saving Goals, Budgets, Recurring Transactions, and Icon Migration preparation

USE neon_money;

-- 1. Update Categories for Icon Migration
-- Change icon column size to accommodate icon names
ALTER TABLE categories MODIFY COLUMN icon VARCHAR(50) DEFAULT 'wallet';

-- 2. Saving Goals Table
CREATE TABLE IF NOT EXISTS saving_goals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  target_amount DECIMAL(15,2) NOT NULL,
  current_amount DECIMAL(15,2) DEFAULT 0,
  target_date DATE,
  color VARCHAR(20) DEFAULT '#bc13fe',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Budgets Table
CREATE TABLE IF NOT EXISTS budgets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  limit_amount DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, category_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 4. Recurring Transactions Table
CREATE TABLE IF NOT EXISTS recurring_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  description VARCHAR(255),
  frequency ENUM('daily', 'weekly', 'monthly', 'yearly') DEFAULT 'monthly',
  next_date DATE NOT NULL,
  last_processed DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 5. Update categories to use Lucide Icon names instead of emojis
UPDATE categories SET icon = 'Briefcase' WHERE name = 'เงินเดือน';
UPDATE categories SET icon = 'Lightbulb' WHERE name = 'รายได้เสริม';
UPDATE categories SET icon = 'TrendingUp' WHERE name = 'ลงทุน';
UPDATE categories SET icon = 'Utensils' WHERE name = 'อาหาร';
UPDATE categories SET icon = 'Car' WHERE name = 'เดินทาง';
UPDATE categories SET icon = 'ShoppingBag' WHERE name = 'ช้อปปิ้ง';
UPDATE categories SET icon = 'Home' WHERE name = 'ที่พัก';
UPDATE categories SET icon = 'Hospital' WHERE name = 'สุขภาพ';
UPDATE categories SET icon = 'Gamepad2' WHERE name = 'บันเทิง';
UPDATE categories SET icon = 'Package' WHERE name = 'อื่นๆ';
