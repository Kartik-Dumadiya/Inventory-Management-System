import pg from 'pg';
import dotenv from 'dotenv';

const { Pool } = pg;

// Load environment variables
dotenv.config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'inventory_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

const pool = new Pool(dbConfig);

// Event handlers
pool.on('connect', (client) => {
  console.log(`✅ New client connected (${client.processID})`);
});

pool.on('acquire', (client) => {
  console.log(`🔗 Client acquired (${client.processID})`);
});

pool.on('remove', (client) => {
  console.log(`🔌 Client removed (${client.processID})`);
});

pool.on('error', (err, client) => {
  console.error('❌ Unexpected error on idle client:', err);
  if (client) {
    console.error(`Client ID: ${client.processID}`);
  }
});

// Function to test database connection
export const testConnection = async () => {
  let client;
  try {
    client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
    console.log('🔍 Database connection test successful:', {
      timestamp: result.rows[0].current_time,
      version: result.rows[0].pg_version.split(' ')[0] + ' ' + result.rows[0].pg_version.split(' ')[1]
    });
    return true;
  } catch (err) {
    console.error('❌ Database connection test failed:', err.message);
    throw err;
  } finally {
    if (client) {
      client.release();
    }
  }
};

// Function to close all connections
export const closePool = async () => {
  try {
    await pool.end();
    console.log('🔒 Database pool closed');
  } catch (err) {
    console.error('❌ Error closing database pool:', err);
  }
};

// Test connection on startup
testConnection().catch(console.error);

export default pool;