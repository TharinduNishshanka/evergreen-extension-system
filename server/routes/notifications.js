const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const authenticateToken = require('../middleware/auth');

// GET /api/notifications - List notifications for logged-in officer
router.get('/', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;

    const [notifications] = await pool.query(
      `SELECT n.id, n.officer_id, n.customer_id, n.message, n.is_read, n.created_at,
              c.name as customer_name, c.phone_number as customer_phone, c.address as customer_address, 
              c.estate_size, c.monthly_harvest_kg, c.supply_start_date
       FROM notifications n
       JOIN customers c ON n.customer_id = c.id
       WHERE n.officer_id = ?
       ORDER BY n.created_at DESC`,
      [officerId]
    );

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return res.json({
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({ error: 'Server error fetching notifications.' });
  }
});

// PUT /api/notifications/read-all - Mark all notifications as read
router.put('/read-all', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;

    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE officer_id = ? AND is_read = FALSE',
      [officerId]
    );

    return res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('Error marking all notifications read:', error);
    return res.status(500).json({ error: 'Server error updating notifications.' });
  }
});

// PUT /api/notifications/:id/read - Mark specific notification as read
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;
    const notificationId = req.params.id;

    const [result] = await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND officer_id = ?',
      [notificationId, officerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Notification not found or unauthorized.' });
    }

    return res.json({ message: 'Notification marked as read.' });
  } catch (error) {
    console.error('Error marking notification read:', error);
    return res.status(500).json({ error: 'Server error updating notification.' });
  }
});

module.exports = router;
