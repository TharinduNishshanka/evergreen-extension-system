const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const authenticateToken = require('../middleware/auth');
const { checkAndGenerateNotifications } = require('../services/notificationScheduler');

const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
  return phoneRegex.test(phone);
};

// GET /api/customers - List all tea suppliers for logged-in officer
router.get('/', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;
    const { search, upcomingDays } = req.query;

    let query = 'SELECT * FROM customers WHERE officer_id = ?';
    const params = [officerId];

    if (search && search.trim() !== '') {
      query += ' AND (name LIKE ? OR phone_number LIKE ? OR address LIKE ? OR estate_size LIKE ? OR leaf_route LIKE ?)';
      const searchTerm = `%${search.trim()}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (upcomingDays) {
      const days = parseInt(upcomingDays);
      if (!isNaN(days)) {
        const today = new Date().toISOString().split('T')[0];
        const futureDate = new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
        query += ' AND supply_start_date BETWEEN ? AND ?';
        params.push(today, futureDate);
      }
    }

    query += ' ORDER BY supply_start_date ASC, created_at DESC';

    const [customers] = await pool.query(query, params);
    return res.json(customers);
  } catch (error) {
    console.error('Error fetching tea suppliers:', error);
    return res.status(500).json({ error: 'Server error fetching tea supplier records.' });
  }
});

// GET /api/customers/:id - Single tea supplier details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;
    const customerId = req.params.id;

    const [customers] = await pool.query(
      'SELECT * FROM customers WHERE id = ? AND officer_id = ?',
      [customerId, officerId]
    );

    if (customers.length === 0) {
      return res.status(404).json({ error: 'Tea supplier record not found or unauthorized.' });
    }

    return res.json(customers[0]);
  } catch (error) {
    console.error('Error fetching tea supplier:', error);
    return res.status(500).json({ error: 'Server error fetching supplier details.' });
  }
});

// POST /api/customers - Add new tea supplier
router.post('/', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;
    const { name, phone_number, address, estate_size, monthly_harvest_kg, leaf_route, supply_start_date } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ error: 'Customer / Estate name is required.' });
    if (!phone_number || !phone_number.trim()) return res.status(400).json({ error: 'Phone number is required.' });
    if (!isValidPhone(phone_number.trim())) return res.status(400).json({ error: 'Invalid phone number format.' });
    if (!address || !address.trim()) return res.status(400).json({ error: 'Address is required.' });
    if (!estate_size || !estate_size.trim()) return res.status(400).json({ error: 'Estate land size (e.g. 2.5 Acres) is required.' });
    if (monthly_harvest_kg === undefined || monthly_harvest_kg === null || isNaN(parseFloat(monthly_harvest_kg))) {
      return res.status(400).json({ error: 'Monthly tea harvest quantity (kg) is required.' });
    }
    if (!leaf_route || !leaf_route.trim()) return res.status(400).json({ error: 'Tea Leaf Route / Line (dalu margaya) is required.' });
    if (!supply_start_date) return res.status(400).json({ error: 'Tea supply start date is required.' });

    const [result] = await pool.query(
      'INSERT INTO customers (officer_id, name, phone_number, address, estate_size, monthly_harvest_kg, leaf_route, supply_start_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        officerId,
        name.trim(),
        phone_number.trim(),
        address.trim(),
        estate_size.trim(),
        parseFloat(monthly_harvest_kg),
        leaf_route.trim(),
        supply_start_date
      ]
    );

    const newCustomerId = result.insertId;
    await checkAndGenerateNotifications();

    const [newCustomer] = await pool.query('SELECT * FROM customers WHERE id = ?', [newCustomerId]);

    return res.status(201).json({
      message: 'Tea supplier added successfully.',
      customer: newCustomer[0]
    });
  } catch (error) {
    console.error('Error creating tea supplier:', error);
    return res.status(500).json({ error: 'Server error adding tea supplier.' });
  }
});

// PUT /api/customers/:id - Edit tea supplier record
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;
    const customerId = req.params.id;
    const { name, phone_number, address, estate_size, monthly_harvest_kg, leaf_route, supply_start_date } = req.body;

    const [existing] = await pool.query(
      'SELECT id FROM customers WHERE id = ? AND officer_id = ?',
      [customerId, officerId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Customer not found or unauthorized.' });
    }

    if (!name || !name.trim()) return res.status(400).json({ error: 'Customer name is required.' });
    if (!phone_number || !phone_number.trim()) return res.status(400).json({ error: 'Phone number is required.' });
    if (!isValidPhone(phone_number.trim())) return res.status(400).json({ error: 'Invalid phone number format.' });
    if (!address || !address.trim()) return res.status(400).json({ error: 'Address is required.' });
    if (!estate_size || !estate_size.trim()) return res.status(400).json({ error: 'Estate size is required.' });
    if (monthly_harvest_kg === undefined || isNaN(parseFloat(monthly_harvest_kg))) {
      return res.status(400).json({ error: 'Monthly harvest (kg) is required.' });
    }
    if (!leaf_route || !leaf_route.trim()) return res.status(400).json({ error: 'Tea Leaf Route / Line is required.' });
    if (!supply_start_date) return res.status(400).json({ error: 'Tea supply start date is required.' });

    await pool.query(
      'UPDATE customers SET name = ?, phone_number = ?, address = ?, estate_size = ?, monthly_harvest_kg = ?, leaf_route = ?, supply_start_date = ? WHERE id = ? AND officer_id = ?',
      [
        name.trim(),
        phone_number.trim(),
        address.trim(),
        estate_size.trim(),
        parseFloat(monthly_harvest_kg),
        leaf_route.trim(),
        supply_start_date,
        customerId,
        officerId
      ]
    );

    await checkAndGenerateNotifications();

    const [updated] = await pool.query('SELECT * FROM customers WHERE id = ?', [customerId]);

    return res.json({
      message: 'Tea supplier record updated successfully.',
      customer: updated[0]
    });
  } catch (error) {
    console.error('Error updating customer:', error);
    return res.status(500).json({ error: 'Server error updating customer.' });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const officerId = req.officer.id;
    const customerId = req.params.id;

    const [result] = await pool.query(
      'DELETE FROM customers WHERE id = ? AND officer_id = ?',
      [customerId, officerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer record not found or unauthorized.' });
    }

    return res.json({ message: 'Tea supplier record deleted successfully.' });
  } catch (error) {
    console.error('Error deleting customer:', error);
    return res.status(500).json({ error: 'Server error deleting customer.' });
  }
});

module.exports = router;
