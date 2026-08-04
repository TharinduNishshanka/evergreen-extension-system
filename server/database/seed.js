const bcrypt = require('bcryptjs');
const { pool, initializeDatabase } = require('../config/db');

async function seed() {
  console.log('🌱 Starting database seed script for Evergreen Tea Extension System...');
  await initializeDatabase();

  try {
    const [existingOfficers] = await pool.query('SELECT * FROM officers WHERE email = ?', ['officer@evergreen.com']);
    
    let officerId;
    if (existingOfficers.length === 0) {
      const passwordHash = await bcrypt.hash('password123', 10);
      const [result] = await pool.query(
        'INSERT INTO officers (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
        ['Kamal Perera (Tea Extension Officer)', 'officer@evergreen.com', '+94-77-1234567', passwordHash]
      );
      officerId = result.insertId;
      console.log('✅ Created default officer: officer@evergreen.com / password123');
    } else {
      officerId = existingOfficers[0].id;
      console.log(`ℹ️ Officer officer@evergreen.com already exists (ID: ${officerId})`);
    }

    const [existingCustomers] = await pool.query('SELECT COUNT(*) as count FROM customers WHERE officer_id = ?', [officerId]);
    
    if (existingCustomers[0].count === 0) {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const in3Days = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
      const in5Days = new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];

      const sampleTeaSuppliers = [
        {
          name: 'Green Hill Tea Smallholding (Sunil Jayasinghe)',
          phone_number: '+94-71-4567890',
          address: 'No. 45, Upper Division, Nuwara Eliya',
          estate_size: '2.5 Acres',
          monthly_harvest_kg: 650.00,
          leaf_route: 'Route 01 - Upper Division Line',
          supply_start_date: today
        },
        {
          name: 'Highland Valley Estate (Bandara & Sons)',
          phone_number: '+94-77-8901234',
          address: '78 Factory Road, Hatton',
          estate_size: '5.0 Acres',
          monthly_harvest_kg: 1400.00,
          leaf_route: 'Route 03 - Hatton Factory Line',
          supply_start_date: tomorrow
        },
        {
          name: 'Mountain View Tea Garden (Anura Fernando)',
          phone_number: '+94-76-3456789',
          address: '102 Plantation Lane, Deniyaya',
          estate_size: '1.2 Acres',
          monthly_harvest_kg: 320.00,
          leaf_route: 'Route 02 - Deniyaya South Line',
          supply_start_date: in3Days
        },
        {
          name: 'Golden Leaf Smallholder (Samanthi Gunawardena)',
          phone_number: '+94-78-9012345',
          address: '30 Hillside Road, Ratnapura',
          estate_size: '3.0 Acres',
          monthly_harvest_kg: 800.00,
          leaf_route: 'Route 04 - Ratnapura Main Line',
          supply_start_date: in5Days
        }
      ];

      for (const cust of sampleTeaSuppliers) {
        await pool.query(
          'INSERT INTO customers (officer_id, name, phone_number, address, estate_size, monthly_harvest_kg, leaf_route, supply_start_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [officerId, cust.name, cust.phone_number, cust.address, cust.estate_size, cust.monthly_harvest_kg, cust.leaf_route, cust.supply_start_date]
        );
      }
      console.log('✅ Seeded 4 sample tea smallholders with Leaf Route info.');

      const notificationScheduler = require('../services/notificationScheduler');
      await notificationScheduler.checkAndGenerateNotifications();
    }

    console.log('🎉 Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed script failed:', error);
    process.exit(1);
  }
}

seed();
