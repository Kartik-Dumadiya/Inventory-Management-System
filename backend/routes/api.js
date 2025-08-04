import express from 'express';
import pool from '../src/db.js';

const router = express.Router();

// Helper function to handle async routes
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Validation middleware
const validateProductId = (req, res, next) => {
  const { productId } = req.params;
  if (!productId || isNaN(parseInt(productId))) {
    return res.status(400).json({ 
      error: 'Invalid product ID',
      message: 'Product ID must be a valid number',
      received: productId
    });
  }
  req.params.productId = parseInt(productId);
  next();
};

// GET /api/inventory-status
router.get('/inventory-status', asyncHandler(async (req, res) => {
  const query = `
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
  `;
  
  const startTime = Date.now();
  const result = await pool.query(query);
  const queryTime = Date.now() - startTime;
  
  console.log(`📊 Inventory status fetched: ${result.rows.length} products (${queryTime}ms)`);
  
  res.json({
    data: result.rows,
    meta: {
      total: result.rows.length,
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

// GET /api/products/:productId/ledger
router.get('/products/:productId/ledger', validateProductId, asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const limit = parseInt(req.query.limit) || 100;
  const offset = parseInt(req.query.offset) || 0;

  const query = `
    SELECT 
      movement_id,
      quantity_change,
      reason,
      notes,
      created_at
    FROM stock_movements 
    WHERE product_id = $1 
    ORDER BY created_at DESC
    LIMIT $2 OFFSET $3;
  `;
  
  const countQuery = `
    SELECT COUNT(*) as total 
    FROM stock_movements 
    WHERE product_id = $1;
  `;
  
  const startTime = Date.now();
  const [result, countResult] = await Promise.all([
    pool.query(query, [productId, limit, offset]),
    pool.query(countQuery, [productId])
  ]);
  const queryTime = Date.now() - startTime;
  
  console.log(`📋 Ledger fetched for product ${productId}: ${result.rows.length} movements (${queryTime}ms)`);
  
  res.json({
    data: result.rows,
    meta: {
      total: parseInt(countResult.rows[0].total),
      limit,
      offset,
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

// GET /api/products/:productId/sales-velocity
router.get('/products/:productId/sales-velocity', validateProductId, asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const days = parseInt(req.query.days) || 7;

  const query = `
    WITH date_series AS (
      SELECT generate_series(
        CURRENT_DATE - INTERVAL '${days - 1} days',
        CURRENT_DATE,
        '1 day'::interval
      )::date as date
    ),
    daily_sales AS (
      SELECT 
        DATE(created_at) as date,
        ABS(SUM(quantity_change)) as units_sold
      FROM stock_movements 
      WHERE product_id = $1 
        AND reason = 'SALE'
        AND created_at >= CURRENT_DATE - INTERVAL '${days - 1} days'
      GROUP BY DATE(created_at)
    )
    SELECT 
      ds.date,
      COALESCE(dsal.units_sold, 0) as units_sold
    FROM date_series ds
    LEFT JOIN daily_sales dsal ON ds.date = dsal.date
    ORDER BY ds.date;
  `;
  
  const startTime = Date.now();
  const result = await pool.query(query, [productId]);
  const queryTime = Date.now() - startTime;
  
  // Calculate average
  const totalSold = result.rows.reduce((sum, row) => sum + parseInt(row.units_sold), 0);
  const average = result.rows.length > 0 ? (totalSold / result.rows.length).toFixed(1) : 0;
  
  console.log(`📈 Sales velocity fetched for product ${productId}: ${days} days (${queryTime}ms)`);
  
  res.json({
    data: result.rows,
    meta: {
      days,
      totalSold,
      averagePerDay: parseFloat(average),
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

// GET /api/products/:productId
router.get('/products/:productId', validateProductId, asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const query = `
    SELECT 
      p.product_id,
      p.name,
      p.sku,
      p.category,
      p.created_at,
      COALESCE(SUM(sm.quantity_change), 0) as current_stock,
      COALESCE(ir.low_stock_threshold, 10) as low_stock_threshold
    FROM products p
    LEFT JOIN stock_movements sm ON p.product_id = sm.product_id
    LEFT JOIN inventory_rules ir ON p.product_id = ir.product_id
    WHERE p.product_id = $1
    GROUP BY p.product_id, p.name, p.sku, p.category, p.created_at, ir.low_stock_threshold;
  `;
  
  const startTime = Date.now();
  const result = await pool.query(query, [productId]);
  const queryTime = Date.now() - startTime;
  
  if (result.rows.length === 0) {
    return res.status(404).json({ 
      error: 'Product not found',
      productId,
      timestamp: new Date().toISOString()
    });
  }
  
  console.log(`🔍 Product ${productId} fetched (${queryTime}ms)`);
  
  res.json({
    data: result.rows[0],
    meta: {
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

// POST /api/stock-movements
router.post('/stock-movements', asyncHandler(async (req, res) => {
  const { product_id, quantity_change, reason, notes } = req.body;
  
  // Validation
  if (!product_id || quantity_change === undefined || !reason) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['product_id', 'quantity_change', 'reason'],
      received: { product_id, quantity_change, reason, notes }
    });
  }

  if (isNaN(parseInt(product_id)) || isNaN(parseInt(quantity_change))) {
    return res.status(400).json({ 
      error: 'Invalid data types',
      message: 'product_id and quantity_change must be numbers',
      received: { product_id: typeof product_id, quantity_change: typeof quantity_change }
    });
  }

  const validReasons = ['SALE', 'SHIPMENT_IN', 'SPOILAGE', 'INVENTORY_ADJUSTMENT', 'RETURN'];
  if (!validReasons.includes(reason)) {
    return res.status(400).json({ 
      error: 'Invalid reason',
      message: `Reason must be one of: ${validReasons.join(', ')}`,
      received: reason
    });
  }

  // Check if product exists
  const productCheck = await pool.query('SELECT product_id, name FROM products WHERE product_id = $1', [product_id]);
  if (productCheck.rows.length === 0) {
    return res.status(404).json({ 
      error: 'Product not found',
      productId: product_id
    });
  }

  const query = `
    INSERT INTO stock_movements (product_id, quantity_change, reason, notes)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  
  const startTime = Date.now();
  const result = await pool.query(query, [product_id, quantity_change, reason, notes]);
  const queryTime = Date.now() - startTime;
  
  console.log(`➕ Stock movement added: Product ${product_id}, Change: ${quantity_change}, Reason: ${reason} (${queryTime}ms)`);
  
  res.status(201).json({
    data: result.rows[0],
    meta: {
      productName: productCheck.rows[0].name,
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

// GET /api/products
router.get('/products', asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;
  const category = req.query.category;

  let query = `
    SELECT 
      p.*,
      COALESCE(SUM(sm.quantity_change), 0) as current_stock
    FROM products p
    LEFT JOIN stock_movements sm ON p.product_id = sm.product_id
  `;
  
  const params = [];
  if (category) {
    query += ` WHERE p.category = $1`;
    params.push(category);
  }
  
  query += `
    GROUP BY p.product_id, p.name, p.sku, p.category, p.created_at
    ORDER BY p.name
    LIMIT $${params.length + 1} OFFSET $${params.length + 2};
  `;
  
  params.push(limit, offset);
  
  const startTime = Date.now();
  const result = await pool.query(query, params);
  const queryTime = Date.now() - startTime;
  
  console.log(`📦 Products fetched: ${result.rows.length} products (${queryTime}ms)`);
  
  res.json({
    data: result.rows,
    meta: {
      total: result.rows.length,
      limit,
      offset,
      category: category || 'all',
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

// GET /api/dashboard-stats
router.get('/dashboard-stats', asyncHandler(async (req, res) => {
  const query = `
    WITH current_stock AS (
      SELECT 
        p.product_id,
        COALESCE(SUM(sm.quantity_change), 0) as current_stock,
        COALESCE(ir.low_stock_threshold, 10) as low_stock_threshold
      FROM products p
      LEFT JOIN stock_movements sm ON p.product_id = sm.product_id
      LEFT JOIN inventory_rules ir ON p.product_id = ir.product_id
      GROUP BY p.product_id, ir.low_stock_threshold
    ),
    stock_status AS (
      SELECT 
        CASE 
          WHEN current_stock <= 0 THEN 'out_of_stock'
          WHEN current_stock <= low_stock_threshold THEN 'low_stock'
          ELSE 'in_stock'
        END as status
      FROM current_stock
    ),
    recent_sales AS (
      SELECT 
        ABS(SUM(quantity_change)) as total_sales_today,
        COUNT(*) as transactions_today
      FROM stock_movements 
      WHERE reason = 'SALE' 
        AND DATE(created_at) = CURRENT_DATE
    ),
    weekly_sales AS (
      SELECT 
        ABS(SUM(quantity_change)) as total_sales_week
      FROM stock_movements 
      WHERE reason = 'SALE' 
        AND created_at >= CURRENT_DATE - INTERVAL '7 days'
    )
    SELECT 
      (SELECT COUNT(*) FROM stock_status WHERE status = 'in_stock') as in_stock_count,
      (SELECT COUNT(*) FROM stock_status WHERE status = 'low_stock') as low_stock_count,
      (SELECT COUNT(*) FROM stock_status WHERE status = 'out_of_stock') as out_of_stock_count,
      (SELECT COUNT(*) FROM products) as total_products,
      (SELECT COALESCE(total_sales_today, 0) FROM recent_sales) as sales_today,
      (SELECT COALESCE(transactions_today, 0) FROM recent_sales) as transactions_today,
      (SELECT COALESCE(total_sales_week, 0) FROM weekly_sales) as sales_this_week;
  `;
  
  const startTime = Date.now();
  const result = await pool.query(query);
  const queryTime = Date.now() - startTime;
  
  console.log(`📊 Dashboard stats fetched (${queryTime}ms)`);
  
  res.json({
    data: result.rows[0],
    meta: {
      queryTime: `${queryTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
}));

export default router;