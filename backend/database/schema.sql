-- Hyperlocal Inventory Dashboard Database Schema
-- Created: 2025-01-24
-- Author: Kartik-Dumadiya

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS stock_movements CASCADE;
DROP TABLE IF EXISTS inventory_rules CASCADE;
DROP TABLE IF EXISTS products CASCADE;

-- Create products table
CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create inventory rules table
CREATE TABLE inventory_rules (
    rule_id SERIAL PRIMARY KEY,
    product_id INTEGER UNIQUE REFERENCES products(product_id) ON DELETE CASCADE,
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create stock movements table (immutable ledger)
CREATE TABLE stock_movements (
    movement_id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    quantity_change INTEGER NOT NULL, -- Positive for additions, negative for deductions
    reason VARCHAR(50) NOT NULL CHECK (reason IN ('SALE', 'SHIPMENT_IN', 'SPOILAGE', 'INVENTORY_ADJUSTMENT', 'RETURN')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at);
CREATE INDEX idx_stock_movements_reason ON stock_movements(reason);
CREATE INDEX idx_products_sku ON products(sku);

-- Insert sample products
INSERT INTO products (name, sku, category) VALUES
('Amul Gold Milk 500ml', 'AGM500', 'Dairy'),
('Britannia Bread White', 'BRB400', 'Bakery'),
('Maggi 2-Minute Noodles', 'MGN200', 'Packaged Food'),
('Tata Tea Premium 250g', 'TTP250', 'Beverages'),
('Mother Dairy Curd 400g', 'MDC400', 'Dairy'),
('Parle-G Biscuits 100g', 'PLG100', 'Snacks'),
('Dove Soap 100g', 'DVS100', 'Personal Care'),
('Surf Excel Detergent 1kg', 'SEX1000', 'Household'),
('Basmati Rice 1kg', 'BSR1000', 'Grains'),
('Coca Cola 500ml', 'CCL500', 'Beverages');

-- Insert inventory rules
INSERT INTO inventory_rules (product_id, low_stock_threshold) VALUES
(1, 20),  -- Amul Gold Milk
(2, 15),  -- Britannia Bread
(3, 30),  -- Maggi Noodles
(4, 25),  -- Tata Tea
(5, 10),  -- Mother Dairy Curd
(6, 50),  -- Parle-G Biscuits
(7, 12),  -- Dove Soap
(8, 8),   -- Surf Excel
(9, 15),  -- Basmati Rice
(10, 24); -- Coca Cola

-- Insert sample stock movements (simulating last 10 days of activity)
INSERT INTO stock_movements (product_id, quantity_change, reason, notes, created_at) VALUES
-- Initial stock (10 days ago)
(1, 100, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(2, 60, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(3, 80, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(4, 45, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(5, 30, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(6, 120, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(7, 25, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(8, 20, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(9, 35, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),
(10, 48, 'SHIPMENT_IN', 'Initial stock - Weekly delivery', NOW() - INTERVAL '10 days'),

-- Sales over the past week
(1, -5, 'SALE', 'Order #1001', NOW() - INTERVAL '9 days'),
(2, -3, 'SALE', 'Order #1002', NOW() - INTERVAL '9 days'),
(3, -8, 'SALE', 'Order #1003', NOW() - INTERVAL '9 days'),
(1, -7, 'SALE', 'Order #1004', NOW() - INTERVAL '8 days'),
(4, -2, 'SALE', 'Order #1005', NOW() - INTERVAL '8 days'),
(5, -4, 'SALE', 'Order #1006', NOW() - INTERVAL '8 days'),
(6, -15, 'SALE', 'Order #1007', NOW() - INTERVAL '8 days'),
(1, -6, 'SALE', 'Order #1008', NOW() - INTERVAL '7 days'),
(2, -4, 'SALE', 'Order #1009', NOW() - INTERVAL '7 days'),
(3, -12, 'SALE', 'Order #1010', NOW() - INTERVAL '7 days'),
(7, -3, 'SALE', 'Order #1011', NOW() - INTERVAL '7 days'),
(8, -1, 'SALE', 'Order #1012', NOW() - INTERVAL '7 days'),
(1, -8, 'SALE', 'Order #1013', NOW() - INTERVAL '6 days'),
(3, -10, 'SALE', 'Order #1014', NOW() - INTERVAL '6 days'),
(4, -3, 'SALE', 'Order #1015', NOW() - INTERVAL '6 days'),
(9, -5, 'SALE', 'Order #1016', NOW() - INTERVAL '6 days'),
(10, -6, 'SALE', 'Order #1017', NOW() - INTERVAL '6 days'),
(1, -4, 'SALE', 'Order #1018', NOW() - INTERVAL '5 days'),
(2, -2, 'SALE', 'Order #1019', NOW() - INTERVAL '5 days'),
(5, -3, 'SALE', 'Order #1020', NOW() - INTERVAL '5 days'),
(6, -20, 'SALE', 'Order #1021', NOW() - INTERVAL '5 days'),
(1, -9, 'SALE', 'Order #1022', NOW() - INTERVAL '4 days'),
(3, -7, 'SALE', 'Order #1023', NOW() - INTERVAL '4 days'),
(4, -4, 'SALE', 'Order #1024', NOW() - INTERVAL '4 days'),
(7, -2, 'SALE', 'Order #1025', NOW() - INTERVAL '4 days'),
(10, -8, 'SALE', 'Order #1026', NOW() - INTERVAL '4 days'),
(1, -3, 'SALE', 'Order #1027', NOW() - INTERVAL '3 days'),
(2, -5, 'SALE', 'Order #1028', NOW() - INTERVAL '3 days'),
(3, -6, 'SALE', 'Order #1029', NOW() - INTERVAL '3 days'),
(8, -2, 'SALE', 'Order #1030', NOW() - INTERVAL '3 days'),
(9, -4, 'SALE', 'Order #1031', NOW() - INTERVAL '3 days'),
(1, -7, 'SALE', 'Order #1032', NOW() - INTERVAL '2 days'),
(4, -1, 'SALE', 'Order #1033', NOW() - INTERVAL '2 days'),
(5, -2, 'SALE', 'Order #1034', NOW() - INTERVAL '2 days'),
(6, -18, 'SALE', 'Order #1035', NOW() - INTERVAL '2 days'),
(10, -5, 'SALE', 'Order #1036', NOW() - INTERVAL '2 days'),
(1, -5, 'SALE', 'Order #1037', NOW() - INTERVAL '1 day'),
(2, -1, 'SALE', 'Order #1038', NOW() - INTERVAL '1 day'),
(3, -9, 'SALE', 'Order #1039', NOW() - INTERVAL '1 day'),
(7, -1, 'SALE', 'Order #1040', NOW() - INTERVAL '1 day'),
(9, -3, 'SALE', 'Order #1041', NOW() - INTERVAL '1 day'),

-- Today's sales
(1, -4, 'SALE', 'Order #1042', NOW() - INTERVAL '6 hours'),
(3, -5, 'SALE', 'Order #1043', NOW() - INTERVAL '4 hours'),
(4, -2, 'SALE', 'Order #1044', NOW() - INTERVAL '3 hours'),
(6, -12, 'SALE', 'Order #1045', NOW() - INTERVAL '2 hours'),
(10, -3, 'SALE', 'Order #1046', NOW() - INTERVAL '1 hour'),

-- Some spoilage/adjustments
(2, -2, 'SPOILAGE', 'Expired bread removed', NOW() - INTERVAL '5 days'),
(5, -1, 'SPOILAGE', 'Damaged packaging', NOW() - INTERVAL '3 days'),
(1, 1, 'INVENTORY_ADJUSTMENT', 'Count correction', NOW() - INTERVAL '2 days'),

-- Recent shipment
(3, 40, 'SHIPMENT_IN', 'Emergency restock - PO #2001', NOW() - INTERVAL '3 days'),
(6, 50, 'SHIPMENT_IN', 'Emergency restock - PO #2002', NOW() - INTERVAL '1 day');

-- Create a view for current stock levels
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

-- Function to get sales velocity for a product
CREATE OR REPLACE FUNCTION get_sales_velocity(p_product_id INTEGER, p_days INTEGER DEFAULT 7)
RETURNS TABLE(date DATE, units_sold BIGINT) AS $$
BEGIN
  RETURN QUERY
  WITH date_series AS (
    SELECT generate_series(
      CURRENT_DATE - (p_days - 1 || ' days')::interval,
      CURRENT_DATE,
      '1 day'::interval
    )::date as date
  ),
  daily_sales AS (
    SELECT 
      DATE(created_at) as sale_date,
      ABS(SUM(quantity_change)) as units_sold
    FROM stock_movements 
    WHERE product_id = p_product_id
      AND reason = 'SALE'
      AND created_at >= CURRENT_DATE - (p_days - 1 || ' days')::interval
    GROUP BY DATE(created_at)
  )
  SELECT 
    ds.date,
    COALESCE(dsal.units_sold, 0) as units_sold
  FROM date_series ds
  LEFT JOIN daily_sales dsal ON ds.date = dsal.sale_date
  ORDER BY ds.date;
END;
$$ LANGUAGE plpgsql;

-- Add some constraints and triggers for data integrity
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_rules_updated_at BEFORE UPDATE ON inventory_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Display current inventory status
SELECT 
  'Database Setup Complete!' as message,
  COUNT(*) as total_products
FROM products;

SELECT * FROM current_inventory;