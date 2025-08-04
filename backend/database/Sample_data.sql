-- =============================================================================
-- HYPERLOCAL INVENTORY DASHBOARD - SIMPLIFIED SETUP
-- =============================================================================
-- Project: Hyperlocal Inventory Management System
-- Author: Kartik-Dumadiya
-- Created: 2025-08-04 11:50:46 UTC
-- Database: PostgreSQL 17+
-- Description: Simple, clean database schema for learning and development
-- =============================================================================

-- Drop existing tables if they exist
DROP TABLE IF EXISTS stock_movements CASCADE;
DROP TABLE IF EXISTS inventory_rules CASCADE;
DROP TABLE IF EXISTS products CASCADE;

-- =============================================================================
-- 1. CREATE CORE TABLES
-- =============================================================================

-- Products Table
CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'General',
    unit_price DECIMAL(10,2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Rules Table
CREATE TABLE inventory_rules (
    rule_id SERIAL PRIMARY KEY,
    product_id INTEGER UNIQUE NOT NULL,
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_inventory_rules_product 
        FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Stock Movements Table (Immutable Ledger)
CREATE TABLE stock_movements (
    movement_id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL,
    quantity_change INTEGER NOT NULL,
    reason VARCHAR(50) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_stock_movements_product 
        FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT,
    CONSTRAINT chk_reason_valid CHECK (
        reason IN ('SALE', 'SHIPMENT_IN', 'SPOILAGE', 'INVENTORY_ADJUSTMENT', 'RETURN')
    )
);

-- =============================================================================
-- 2. CREATE INDEXES FOR PERFORMANCE
-- =============================================================================

CREATE INDEX idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at DESC);
CREATE INDEX idx_stock_movements_reason ON stock_movements(reason);

-- =============================================================================
-- 3. INSERT SAMPLE PRODUCTS
-- =============================================================================

INSERT INTO products (name, sku, category, unit_price) VALUES
('Amul Gold Milk 500ml', 'AGM500', 'Dairy', 28.00),
('Britannia Bread White 400g', 'BRB400', 'Bakery', 22.00),
('Maggi 2-Minute Noodles 70g', 'MGN070', 'Packaged Food', 14.00),
('Tata Tea Premium 250g', 'TTP250', 'Beverages', 105.00),
('Coca Cola 500ml', 'CCL500', 'Beverages', 20.00),
('Bisleri Water 1L', 'BSL001', 'Beverages', 20.00),
('Dove Soap 100g', 'DVS100', 'Personal Care', 45.00),
('Surf Excel Detergent 1kg', 'SEX1000', 'Household', 165.00),
('India Gate Basmati Rice 1kg', 'IGB1000', 'Grains', 145.00),
('Tata Salt 1kg', 'TTS1000', 'Grains', 22.00);

-- =============================================================================
-- 4. INSERT INVENTORY RULES
-- =============================================================================

INSERT INTO inventory_rules (product_id, low_stock_threshold) VALUES
(1, 20),  -- Amul Milk
(2, 15),  -- Britannia Bread
(3, 30),  -- Maggi Noodles
(4, 25),  -- Tata Tea
(5, 40),  -- Coca Cola
(6, 30),  -- Bisleri Water
(7, 25),  -- Dove Soap
(8, 10),  -- Surf Excel
(9, 12),  -- Basmati Rice
(10, 20); -- Tata Salt

-- =============================================================================
-- 5. INSERT SAMPLE STOCK MOVEMENTS (Last 7 Days)
-- =============================================================================

-- Initial stock (7 days ago)
INSERT INTO stock_movements (product_id, quantity_change, reason, notes, created_at) VALUES
(1, 100, 'SHIPMENT_IN', 'Initial stock - Amul Milk', '2025-07-28 10:00:00+00'),
(2, 80, 'SHIPMENT_IN', 'Initial stock - Britannia Bread', '2025-07-28 10:00:00+00'),
(3, 150, 'SHIPMENT_IN', 'Initial stock - Maggi Noodles', '2025-07-28 10:00:00+00'),
(4, 60, 'SHIPMENT_IN', 'Initial stock - Tata Tea', '2025-07-28 10:00:00+00'),
(5, 120, 'SHIPMENT_IN', 'Initial stock - Coca Cola', '2025-07-28 10:00:00+00'),
(6, 200, 'SHIPMENT_IN', 'Initial stock - Bisleri Water', '2025-07-28 10:00:00+00'),
(7, 100, 'SHIPMENT_IN', 'Initial stock - Dove Soap', '2025-07-28 10:00:00+00'),
(8, 40, 'SHIPMENT_IN', 'Initial stock - Surf Excel', '2025-07-28 10:00:00+00'),
(9, 50, 'SHIPMENT_IN', 'Initial stock - Basmati Rice', '2025-07-28 10:00:00+00'),
(10, 80, 'SHIPMENT_IN', 'Initial stock - Tata Salt', '2025-07-28 10:00:00+00');

-- Sales data for last 7 days (for velocity calculation)
INSERT INTO stock_movements (product_id, quantity_change, reason, notes, created_at) VALUES
-- 6 days ago (2025-07-29)
(1, -5, 'SALE', 'Customer order ORD-001', '2025-07-29 09:00:00+00'),
(2, -3, 'SALE', 'Customer order ORD-002', '2025-07-29 10:00:00+00'),
(3, -8, 'SALE', 'Customer order ORD-003', '2025-07-29 11:00:00+00'),
(5, -6, 'SALE', 'Customer order ORD-004', '2025-07-29 14:00:00+00'),

-- 5 days ago (2025-07-30)
(1, -4, 'SALE', 'Customer order ORD-005', '2025-07-30 09:00:00+00'),
(3, -10, 'SALE', 'Customer order ORD-006', '2025-07-30 10:00:00+00'),
(6, -8, 'SALE', 'Customer order ORD-007', '2025-07-30 11:00:00+00'),
(7, -3, 'SALE', 'Customer order ORD-008', '2025-07-30 15:00:00+00'),

-- 4 days ago (2025-07-31)
(1, -6, 'SALE', 'Customer order ORD-009', '2025-07-31 09:00:00+00'),
(2, -4, 'SALE', 'Customer order ORD-010', '2025-07-31 10:00:00+00'),
(3, -12, 'SALE', 'Customer order ORD-011', '2025-07-31 11:00:00+00'),
(5, -5, 'SALE', 'Customer order ORD-012', '2025-07-31 14:00:00+00'),

-- 3 days ago (2025-08-01)
(1, -3, 'SALE', 'Customer order ORD-013', '2025-08-01 09:00:00+00'),
(3, -7, 'SALE', 'Customer order ORD-014', '2025-08-01 10:00:00+00'),
(6, -10, 'SALE', 'Customer order ORD-015', '2025-08-01 11:00:00+00'),
(9, -2, 'SALE', 'Customer order ORD-016', '2025-08-01 15:00:00+00'),

-- 2 days ago (2025-08-02)
(1, -7, 'SALE', 'Customer order ORD-017', '2025-08-02 09:00:00+00'),
(2, -2, 'SALE', 'Customer order ORD-018', '2025-08-02 10:00:00+00'),
(3, -9, 'SALE', 'Customer order ORD-019', '2025-08-02 11:00:00+00'),
(5, -4, 'SALE', 'Customer order ORD-020', '2025-08-02 14:00:00+00'),
(7, -2, 'SALE', 'Customer order ORD-021', '2025-08-02 15:00:00+00'),

-- Yesterday (2025-08-03)
(1, -4, 'SALE', 'Customer order ORD-022', '2025-08-03 09:00:00+00'),
(2, -3, 'SALE', 'Customer order ORD-023', '2025-08-03 10:00:00+00'),
(3, -6, 'SALE', 'Customer order ORD-024', '2025-08-03 11:00:00+00'),
(6, -7, 'SALE', 'Customer order ORD-025', '2025-08-03 16:00:00+00'),
(10, -3, 'SALE', 'Customer order ORD-026', '2025-08-03 17:00:00+00'),

-- Today (2025-08-04)
(1, -2, 'SALE', 'Morning order ORD-027', '2025-08-04 08:00:00+00'),
(3, -5, 'SALE', 'Morning order ORD-028', '2025-08-04 09:00:00+00'),
(5, -3, 'SALE', 'Current order ORD-029', '2025-08-04 11:00:00+00'),
(6, -4, 'SALE', 'Current order ORD-030', '2025-08-04 11:30:00+00');

-- =============================================================================
-- 6. CREATE SIMPLE VIEW FOR CURRENT INVENTORY
-- =============================================================================

CREATE OR REPLACE VIEW current_inventory AS
WITH current_stock AS (
    SELECT 
        p.product_id,
        p.name,
        p.sku,
        p.category,
        COALESCE(SUM(sm.quantity_change), 0) as current_stock
    FROM products p
    LEFT JOIN stock_movements sm ON p.product_id = sm.product_id
    GROUP BY p.product_id, p.name, p.sku, p.category
)
SELECT 
    cs.*,
    COALESCE(ir.low_stock_threshold, 10) as low_stock_threshold,
    CASE 
        WHEN cs.current_stock <= 0 THEN 'Out of Stock'
        WHEN cs.current_stock <= COALESCE(ir.low_stock_threshold, 10) THEN 'Low Stock'
        ELSE 'In Stock'
    END as status
FROM current_stock cs
LEFT JOIN inventory_rules ir ON cs.product_id = ir.product_id
ORDER BY cs.name;

-- =============================================================================
-- 7. VERIFICATION
-- =============================================================================

-- Show setup completion
SELECT 
    '✅ SIMPLE DATABASE SETUP COMPLETED!' as message,
    NOW() as setup_completed_at,
    'Kartik-Dumadiya' as setup_by;

-- Show current inventory
SELECT 
    name,
    sku,
    current_stock,
    status
FROM current_inventory;

-- Show total counts
SELECT 
    (SELECT COUNT(*) FROM products) as total_products,
    (SELECT COUNT(*) FROM stock_movements) as total_movements,
    (SELECT COUNT(*) FROM current_inventory WHERE status = 'In Stock') as in_stock,
    (SELECT COUNT(*) FROM current_inventory WHERE status = 'Low Stock') as low_stock;