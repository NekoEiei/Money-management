-- Neon Street Money — Database Initialization Script
-- Run: mysql -u root -p < scripts/init-db.sql

CREATE DATABASE IF NOT EXISTS neon_money
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE neon_money;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  icon VARCHAR(10) DEFAULT '💰',
  color VARCHAR(20) DEFAULT '#bc13fe',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT,
  type ENUM('income', 'expense') NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  description VARCHAR(255),
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Default demo user (password: demo1234)
INSERT IGNORE INTO users (name, email, password_hash) VALUES 
('Demo User', 'demo@neon.money', '$2a$10$jL2jQId070Fe6qa97MS4H.qr.jfYDnvAGx3WWrtTe.p2LDjOF.mtW');

-- Default categories for demo user
INSERT IGNORE INTO categories (user_id, name, type, icon, color) VALUES
(1, 'เงินเดือน', 'income', '💼', '#10b981'),
(1, 'รายได้เสริม', 'income', '💡', '#06b6d4'),
(1, 'ลงทุน', 'income', '📈', '#8b5cf6'),
(1, 'อาหาร', 'expense', '🍜', '#f59e0b'),
(1, 'เดินทาง', 'expense', '🚗', '#ef4444'),
(1, 'ช้อปปิ้ง', 'expense', '🛍️', '#ec4899'),
(1, 'ที่พัก', 'expense', '🏠', '#6366f1'),
(1, 'สุขภาพ', 'expense', '🏥', '#14b8a6'),
(1, 'บันเทิง', 'expense', '🎮', '#f97316'),
(1, 'อื่นๆ', 'expense', '📦', '#9ea3b0');

-- Demo transactions for the last 6 months
INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date) VALUES
(1, 1, 'income', 55000.00, 'เงินเดือนมีนาคม 2026', '2026-03-01'),
(1, 2, 'income', 8500.00, 'งาน Freelance', '2026-03-10'),
(1, 4, 'expense', 4200.00, 'ค่าอาหารทั้งเดือน', '2026-03-31'),
(1, 5, 'expense', 2100.00, 'ค่าน้ำมัน', '2026-03-31'),
(1, 6, 'expense', 5600.00, 'ช้อปปิ้งออนไลน์', '2026-03-25'),
(1, 7, 'expense', 8000.00, 'ค่าเช่าบ้าน', '2026-03-01'),
(1, 1, 'income', 55000.00, 'เงินเดือนเมษายน 2026', '2026-04-01'),
(1, 2, 'income', 12000.00, 'งาน Freelance เว็บไซต์', '2026-04-05'),
(1, 4, 'expense', 3800.00, 'ค่าอาหาร', '2026-04-07'),
(1, 5, 'expense', 1500.00, 'Grab / BTS', '2026-04-06'),
(1, 7, 'expense', 8000.00, 'ค่าเช่าบ้าน', '2026-04-01'),
(1, 9, 'expense', 2200.00, 'Netflix, Spotify, Game', '2026-04-03');
