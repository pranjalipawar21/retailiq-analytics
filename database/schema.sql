-- ============================================================
-- RetailIQ Analytics — MySQL Schema
-- Run: mysql -u root -p retailiq_db < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS retailiq_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE retailiq_db;

-- ── Users (auth) ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('admin','analyst','viewer') DEFAULT 'analyst',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Products ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  category    ENUM('Electronics','Apparel','Home','Sports','Other') NOT NULL,
  sku         VARCHAR(50)  UNIQUE,
  unit_cost   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  unit_price  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  stock_qty   INT DEFAULT 0,
  status      ENUM('Active','Low Stock','Out of Stock','Discontinued') DEFAULT 'Active',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Customers ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  email           VARCHAR(150) UNIQUE,
  phone           VARCHAR(20),
  region          VARCHAR(80),
  segment         ENUM('Champions','Loyal','At-Risk','Dormant','New') DEFAULT 'New',
  lifetime_value  DECIMAL(12,2) DEFAULT 0.00,
  order_frequency DECIMAL(5,2)  DEFAULT 0.00,
  churned         TINYINT(1)    DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Orders ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  customer_id  INT NOT NULL,
  order_date   DATE NOT NULL,
  region       VARCHAR(80),
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  profit       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status       ENUM('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- ── Order Details ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_details (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  order_id    INT NOT NULL,
  product_id  INT NOT NULL,
  quantity    INT NOT NULL DEFAULT 1,
  unit_price  DECIMAL(10,2) NOT NULL,
  unit_cost   DECIMAL(10,2) NOT NULL,
  discount    DECIMAL(5,2)  DEFAULT 0.00,
  margin_pct  DECIMAL(5,2)  GENERATED ALWAYS AS
              (ROUND((unit_price - unit_cost) / unit_price * 100, 2)) STORED,
  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- ── Indexes for analytics queries ─────────────────────────────
CREATE INDEX idx_orders_date    ON orders(order_date);
CREATE INDEX idx_orders_region  ON orders(region);
CREATE INDEX idx_orders_status  ON orders(status);
CREATE INDEX idx_orders_cust    ON orders(customer_id);
CREATE INDEX idx_od_order       ON order_details(order_id);
CREATE INDEX idx_od_product     ON order_details(product_id);
CREATE INDEX idx_cust_segment   ON customers(segment);
CREATE INDEX idx_prod_category  ON products(category);
