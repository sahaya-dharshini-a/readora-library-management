-- ============================================================
-- Readora — MySQL Database Setup
-- Run this in MySQL Workbench or MySQL CLI before starting the app
-- ============================================================

CREATE DATABASE IF NOT EXISTS readora_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE readora_db;

-- Table is auto-created by Spring JPA (ddl-auto=update)
-- But you can also manually create it:

CREATE TABLE IF NOT EXISTS books (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  book_title          VARCHAR(200) NOT NULL,
  author_name         VARCHAR(150) NOT NULL,
  category            VARCHAR(100) NOT NULL,
  isbn_number         VARCHAR(20)  NOT NULL UNIQUE,
  published_year      INT,
  availability_status VARCHAR(20)  NOT NULL DEFAULT 'Available',
  created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Sample data
INSERT INTO books (book_title, author_name, category, isbn_number, published_year, availability_status) VALUES
  ('The Great Gatsby',        'F. Scott Fitzgerald', 'Literature', '978-0743273565', 1925, 'Available'),
  ('Clean Code',              'Robert C. Martin',    'Technology', '978-0132350884', 2008, 'Available'),
  ('A Brief History of Time', 'Stephen Hawking',     'Science',    '978-0553380163', 1988, 'Issued'),
  ('Thinking, Fast and Slow', 'Daniel Kahneman',     'Non-Fiction','978-0374533557', 2011, 'Available'),
  ('The Art of War',          'Sun Tzu',             'Philosophy', '978-1590302255', 500,  'Available');

