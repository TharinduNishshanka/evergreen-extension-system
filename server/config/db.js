const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'evergreen_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
};

const pool = mysql.createPool(dbConfig);

async function initializeDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\`;`);
    await connection.query(`USE \`${dbConfig.database}\`;`);

    // Officers Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS officers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        phone VARCHAR(20),
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Customers Table (Tea Smallholders & Estates)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        officer_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        phone_number VARCHAR(20) NOT NULL,
        address TEXT NOT NULL,
        estate_size VARCHAR(50) NOT NULL,
        monthly_harvest_kg DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        leaf_route VARCHAR(100) NOT NULL DEFAULT 'Main Route Line A',
        supply_start_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE CASCADE
      );
    `);

    // Migration helper: check if leaf_route column exists
    try {
      const [cols] = await connection.query(`SHOW COLUMNS FROM customers LIKE 'leaf_route'`);
      if (cols.length === 0) {
        await connection.query(`ALTER TABLE customers ADD COLUMN leaf_route VARCHAR(100) NOT NULL DEFAULT 'Main Route Line A'`);
      }
    } catch (e) {
      // ignore
    }

    // Notifications Table
    await connection.query(`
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
    `);

    console.log('✅ MySQL Database & Tables (Tea Extension with Leaf Route) initialized successfully.');
  } catch (error) {
    console.error('⚠️ Database initialization check failed:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

module.exports = {
  pool,
  initializeDatabase
};
