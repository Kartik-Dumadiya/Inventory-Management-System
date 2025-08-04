import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { testConnection, closePool } from './db.js';

// Get current file directory (ES6 modules equivalent of __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
  console.log('🚀 Starting database setup...');
  console.log('📅 Setup Date:', new Date().toISOString());
  console.log('👤 Setup by: Kartik-Dumadiya');
  
  try {
    // Test connection first
    await testConnection();
    
    // Read and execute schema file
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    console.log('📄 Reading schema from:', schemaPath);
    
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at: ${schemaPath}`);
    }
    
    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('📝 Schema file loaded successfully');
    
    // Execute schema
    console.log('⚡ Executing database schema...');
    await pool.query(schema);
    
    console.log('✅ Database setup completed successfully!');
    
    // Test the setup by fetching current inventory
    console.log('🔍 Verifying setup with sample queries...');
    
    const productCount = await pool.query('SELECT COUNT(*) as count FROM products;');
    console.log(`📦 Products created: ${productCount.rows[0].count}`);
    
    const movementCount = await pool.query('SELECT COUNT(*) as count FROM stock_movements;');
    console.log(`📋 Stock movements created: ${movementCount.rows[0].count}`);
    
    const inventoryResult = await pool.query('SELECT * FROM current_inventory LIMIT 5;');
    console.log('📊 Sample inventory data:');
    console.table(inventoryResult.rows);
    
    // Display summary statistics
    const statsResult = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM products) as total_products,
        (SELECT COUNT(*) FROM stock_movements) as total_movements,
        (SELECT COUNT(*) FROM inventory_rules) as total_rules,
        (SELECT COUNT(*) FROM current_inventory WHERE status = 'In Stock') as in_stock,
        (SELECT COUNT(*) FROM current_inventory WHERE status = 'Low Stock') as low_stock,
        (SELECT COUNT(*) FROM current_inventory WHERE status = 'Out of Stock') as out_of_stock
    `);
    
    console.log('\n📈 Setup Summary:');
    console.table(statsResult.rows[0]);
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('🔗 You can now start the server with: npm run dev');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  } finally {
    await closePool();
    process.exit(0);
  }
}

// Run setup
setupDatabase();