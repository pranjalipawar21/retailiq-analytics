-- ============================================================
-- RetailIQ Analytics — Seed Data
-- Run AFTER schema.sql: mysql -u root -p retailiq_db < seed.sql
-- ============================================================
USE retailiq_db;

-- ── Admin user (password: Admin@123) ─────────────────────────
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User',    'admin@retailiq.com',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Analyst User',  'analyst@retailiq.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'analyst');

-- ── Products ─────────────────────────────────────────────────
INSERT INTO products (name, category, sku, unit_cost, unit_price, stock_qty, status) VALUES
('MacBook Pro 14"',         'Electronics', 'ELEC-001', 935.00, 1299.00, 48,  'Active'),
('Samsung 4K TV 55"',       'Electronics', 'ELEC-002', 420.00, 599.00,  62,  'Active'),
('Sony WH-1000XM5',         'Electronics', 'ELEC-003', 224.00, 349.00,  130, 'Active'),
('iPad Air 5th Gen',        'Electronics', 'ELEC-004', 449.00, 599.00,  75,  'Active'),
('Bose SoundLink Flex',     'Electronics', 'ELEC-005', 99.00,  149.00,  200, 'Active'),
('Nike Air Max 270',        'Apparel',     'APRL-001', 52.00,  89.00,   340, 'Active'),
('Adidas Ultraboost 23',    'Apparel',     'APRL-002', 68.00,  119.00,  280, 'Active'),
('Levi''s 501 Jeans',       'Apparel',     'APRL-003', 34.00,  59.00,   420, 'Active'),
('North Face Puffer Jacket','Apparel',     'APRL-004', 89.00,  149.00,  180, 'Active'),
('Champion Hoodie',         'Apparel',     'APRL-005', 28.00,  49.00,   380, 'Active'),
('Dyson V15 Vacuum',        'Home',        'HOME-001', 399.00, 649.00,  55,  'Active'),
('Instant Pot Duo 7-in-1',  'Home',        'HOME-002', 49.00,  89.00,   160, 'Active'),
('Ninja Air Fryer XL',      'Home',        'HOME-003', 59.00,  99.00,   140, 'Active'),
('Casper Original Mattress','Home',        'HOME-004', 449.00, 695.00,  22,  'Active'),
('Cuisinart Coffee Maker',  'Home',        'HOME-005', 44.00,  74.00,   95,  'Active'),
('Peloton Bike+',           'Sports',      'SPRT-001', 1999.00,2495.00, 12,  'Low Stock'),
('YETI Rambler 30oz',       'Sports',      'SPRT-002', 18.00,  38.00,   640, 'Active'),
('Garmin Forerunner 955',   'Sports',      'SPRT-003', 299.00, 499.00,  88,  'Active'),
('TRX Suspension Trainer',  'Sports',      'SPRT-004', 89.00,  149.00,  120, 'Active'),
('Hydro Flask 32oz',        'Sports',      'SPRT-005', 20.00,  44.00,   510, 'Active');

-- ── Customers ────────────────────────────────────────────────
INSERT INTO customers (name, email, phone, region, segment, lifetime_value, order_frequency, churned) VALUES
('Sarah Johnson',    'sarah.j@email.com',    '555-0101', 'North East', 'Champions',  2840.00, 9.2, 0),
('Marcus Chen',      'marcus.c@email.com',   '555-0102', 'West Coast', 'Champions',  3120.00, 11.4, 0),
('Priya Sharma',     'priya.s@email.com',    '555-0103', 'South',      'Loyal',      1240.00, 5.8, 0),
('James Williams',   'james.w@email.com',    '555-0104', 'North East', 'Champions',  2680.00, 8.7, 0),
('Emma Davis',       'emma.d@email.com',     '555-0105', 'West Coast', 'Loyal',      980.00,  4.2, 0),
('Robert Wilson',    'robert.w@email.com',   '555-0106', 'Mid West',   'At-Risk',    640.00,  2.1, 0),
('Olivia Martinez',  'olivia.m@email.com',   '555-0107', 'South',      'New',        189.00,  1.0, 0),
('David Brown',      'david.b@email.com',    '555-0108', 'North East', 'Dormant',    420.00,  1.8, 0),
('Sophia Anderson',  'sophia.a@email.com',   '555-0109', 'West Coast', 'Champions',  1890.00, 7.3, 0),
('Michael Taylor',   'michael.t@email.com',  '555-0110', 'Mountain',   'Loyal',      760.00,  3.9, 0),
('Isabella Thomas',  'isabella.t@email.com', '555-0111', 'South',      'New',        245.00,  1.2, 0),
('William Jackson',  'william.j@email.com',  '555-0112', 'North East', 'At-Risk',    580.00,  2.4, 0),
('Mia White',        'mia.w@email.com',      '555-0113', 'West Coast', 'Loyal',      1120.00, 4.8, 0),
('Alexander Harris', 'alex.h@email.com',     '555-0114', 'Mid West',   'Dormant',    310.00,  1.5, 0),
('Charlotte Lewis',  'char.l@email.com',     '555-0115', 'South',      'Champions',  2240.00, 8.1, 0);

-- ── Orders (6 months) ────────────────────────────────────────
INSERT INTO orders (customer_id, order_date, region, total_amount, profit, status) VALUES
(1, '2024-01-05', 'North East', 1299.00, 364.00, 'delivered'),
(2, '2024-01-08', 'West Coast', 349.00,  125.00, 'delivered'),
(3, '2024-01-12', 'South',      89.00,   37.00,  'delivered'),
(4, '2024-01-15', 'North East', 599.00,  179.00, 'delivered'),
(5, '2024-01-18', 'West Coast', 649.00,  250.00, 'delivered'),
(6, '2024-02-02', 'Mid West',   89.00,   37.00,  'delivered'),
(7, '2024-02-10', 'South',      119.00,  51.00,  'delivered'),
(8, '2024-02-14', 'North East', 149.00,  60.00,  'delivered'),
(9, '2024-02-20', 'West Coast', 2495.00, 496.00, 'delivered'),
(10,'2024-02-25', 'Mountain',   499.00,  200.00, 'delivered'),
(1, '2024-03-03', 'North East', 149.00,  50.00,  'delivered'),
(2, '2024-03-08', 'West Coast', 599.00,  150.00, 'delivered'),
(3, '2024-03-15', 'South',      44.00,   24.00,  'delivered'),
(4, '2024-03-20', 'North East', 89.00,   40.00,  'delivered'),
(5, '2024-03-28', 'West Coast', 349.00,  125.00, 'delivered'),
(11,'2024-04-04', 'South',      74.00,   30.00,  'delivered'),
(12,'2024-04-09', 'North East', 59.00,   25.00,  'delivered'),
(13,'2024-04-14', 'West Coast', 149.00,  60.00,  'delivered'),
(14,'2024-04-19', 'Mid West',   38.00,   20.00,  'delivered'),
(15,'2024-04-24', 'South',      1299.00, 364.00, 'delivered'),
(1, '2024-05-02', 'North East', 695.00,  246.00, 'delivered'),
(2, '2024-05-07', 'West Coast', 499.00,  200.00, 'delivered'),
(9, '2024-05-12', 'West Coast', 349.00,  125.00, 'delivered'),
(4, '2024-05-18', 'North East', 119.00,  51.00,  'delivered'),
(15,'2024-05-23', 'South',      149.00,  60.00,  'delivered'),
(1, '2024-06-01', 'North East', 599.00,  179.00, 'delivered'),
(2, '2024-06-05', 'West Coast', 89.00,   37.00,  'processing'),
(3, '2024-06-10', 'South',      149.00,  75.00,  'shipped'),
(4, '2024-06-12', 'North East', 1299.00, 364.00, 'delivered'),
(5, '2024-06-15', 'West Coast', 649.00,  250.00, 'processing');

-- ── Order Details ─────────────────────────────────────────────
INSERT INTO order_details (order_id, product_id, quantity, unit_price, unit_cost, discount) VALUES
(1, 1, 1, 1299.00, 935.00, 0.00),
(2, 3, 1, 349.00,  224.00, 0.00),
(3, 6, 1, 89.00,   52.00,  0.00),
(4, 2, 1, 599.00,  420.00, 0.00),
(5, 11,1, 649.00,  399.00, 0.00),
(6, 6, 1, 89.00,   52.00,  0.00),
(7, 7, 1, 119.00,  68.00,  0.00),
(8, 19,1, 149.00,  89.00,  0.00),
(9, 16,1, 2495.00, 1999.00,0.00),
(10,18,1, 499.00,  299.00, 0.00),
(11,5, 1, 149.00,  99.00,  0.00),
(12,4, 1, 599.00,  449.00, 0.00),
(13,20,2, 22.00,   10.00,  0.00),
(14,12,1, 89.00,   49.00,  0.00),
(15,3, 1, 349.00,  224.00, 0.00),
(16,15,1, 74.00,   44.00,  0.00),
(17,8, 1, 59.00,   34.00,  0.00),
(18,9, 1, 149.00,  89.00,  0.00),
(19,17,1, 38.00,   18.00,  0.00),
(20,1, 1, 1299.00, 935.00, 0.00),
(21,14,1, 695.00,  449.00, 0.00),
(22,18,1, 499.00,  299.00, 0.00),
(23,3, 1, 349.00,  224.00, 0.00),
(24,7, 1, 119.00,  68.00,  0.00),
(25,5, 1, 149.00,  99.00,  0.00),
(26,2, 1, 599.00,  420.00, 0.00),
(27,6, 1, 89.00,   52.00,  0.00),
(28,9, 1, 149.00,  89.00,  0.00),
(29,1, 1, 1299.00, 935.00, 0.00),
(30,11,1, 649.00,  399.00, 0.00);
