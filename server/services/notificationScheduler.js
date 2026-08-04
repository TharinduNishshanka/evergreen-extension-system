const cron = require('node-cron');
const { pool } = require('../config/db');

/**
 * Checks database for tea suppliers starting tea delivery today or tomorrow,
 * and generates notifications for officers if not already notified.
 */
async function checkAndGenerateNotifications() {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const [customers] = await pool.query(
      `SELECT c.*, o.name as officer_name 
       FROM customers c 
       JOIN officers o ON c.officer_id = o.id 
       WHERE c.supply_start_date IN (?, ?)`,
      [todayStr, tomorrowStr]
    );

    let createdCount = 0;

    for (const cust of customers) {
      const isToday = cust.supply_start_date === todayStr;
      const message = isToday
        ? `🍃 Tea supply starts TODAY (${cust.supply_start_date}) for ${cust.name}! (Route: ${cust.leaf_route || 'Line A'}, Est: ${cust.monthly_harvest_kg} kg/mo, Phone: ${cust.phone_number})`
        : `⏰ Tea supply starts TOMORROW (${cust.supply_start_date}) for ${cust.name}. (Route: ${cust.leaf_route || 'Line A'}, Est: ${cust.monthly_harvest_kg} kg/mo, Phone: ${cust.phone_number})`;

      const [existing] = await pool.query(
        `SELECT id FROM notifications WHERE officer_id = ? AND customer_id = ? AND message = ?`,
        [cust.officer_id, cust.id, message]
      );

      if (existing.length === 0) {
        await pool.query(
          `INSERT INTO notifications (officer_id, customer_id, message, is_read) VALUES (?, ?, ?, ?)`,
          [cust.officer_id, cust.id, message, false]
        );
        createdCount++;
      }
    }

    if (createdCount > 0) {
      console.log(`📢 Generated ${createdCount} new tea supply notifications.`);
    }
  } catch (error) {
    console.error('Error checking tea notifications:', error.message);
  }
}

function startCronScheduler() {
  cron.schedule('0 0 * * *', () => {
    console.log('⏰ Scheduled Cron: Checking tea supply start dates...');
    checkAndGenerateNotifications();
  });
  checkAndGenerateNotifications();
}

module.exports = {
  startCronScheduler,
  checkAndGenerateNotifications
};
