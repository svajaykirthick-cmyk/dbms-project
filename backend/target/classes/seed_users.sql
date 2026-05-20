-- ============================================================
-- AJ-Node — Seed Users with BCrypt Hashed Passwords
-- ============================================================
-- Run this in your MySQL terminal:
--   mysql -u root -p inventory_db < seed_users.sql
--
-- OR paste directly into MySQL Workbench / DBeaver.
--
-- Password for BOTH accounts: password123
-- BCrypt hash of 'password123' (strength 10):
--   $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq
-- ============================================================

USE inventory_db;

-- Safely insert without truncating (preserves existing users)
INSERT IGNORE INTO users (username, password, role) VALUES
(
  'ajay_admin',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq',
  'ROLE_ADMIN'
),
(
  'staff_operator',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq',
  'ROLE_USER'
);

-- Verify
SELECT id, username, role FROM users;
