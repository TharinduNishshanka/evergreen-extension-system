-- Evergreen Tea Extension Management System Database Schema
CREATE DATABASE IF NOT EXISTS evergreen_db;
USE evergreen_db;

-- Table: officers
CREATE TABLE IF NOT EXISTS officers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: customers (tea suppliers / smallholders)
CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  officer_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  estate_size VARCHAR(50) NOT NULL,            -- e.g. "2.5 Acres"
  monthly_harvest_kg DECIMAL(10,2) NOT NULL,   -- e.g. 650.00 (kg/month)
  leaf_route VARCHAR(100) NOT NULL,            -- e.g. "Line 03 - Upper Slope Route" (dalu margaya)
  supply_start_date DATE NOT NULL,            -- Tea delivery start date
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE CASCADE
);

-- Table: notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  officer_id INT NOT NULL,
  customer_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
