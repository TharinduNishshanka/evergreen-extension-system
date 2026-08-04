const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const authenticateToken = require('../middleware/auth');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide both email and password.' });
    }

    const [officers] = await pool.query('SELECT * FROM officers WHERE email = ?', [email.trim().toLowerCase()]);
    if (officers.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const officer = officers[0];
    const isPasswordValid = await bcrypt.compare(password, officer.password_hash);
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const tokenPayload = {
      id: officer.id,
      name: officer.name,
      email: officer.email,
      phone: officer.phone
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || 'evergreen_secret', {
      expiresIn: '24h'
    });

    return res.json({
      message: 'Login successful',
      token,
      officer: {
        id: officer.id,
        name: officer.name,
        email: officer.email,
        phone: officer.phone,
        created_at: officer.created_at
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login.' });
  }
});

// POST /api/auth/register - Create new Extension Officer account
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Full Name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if email already registered
    const [existing] = await pool.query('SELECT id FROM officers WHERE LOWER(email) = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'An Extension Officer with this email address already exists.' });
    }

    // Hash password with bcrypt
    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO officers (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
      [name.trim(), cleanEmail, phone ? phone.trim() : null, password_hash]
    );

    const newOfficerId = result.insertId;

    // Generate JWT token so user can be logged in automatically after signup
    const tokenPayload = {
      id: newOfficerId,
      name: name.trim(),
      email: cleanEmail,
      phone: phone ? phone.trim() : null
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || 'evergreen_secret', {
      expiresIn: '24h'
    });

    return res.status(201).json({
      message: 'Extension Officer account created successfully.',
      token,
      officer: {
        id: newOfficerId,
        name: name.trim(),
        email: cleanEmail,
        phone: phone ? phone.trim() : null
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Server error during officer registration.' });
  }
});

// GET /api/auth/me (Get logged in officer details)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [officers] = await pool.query(
      'SELECT id, name, email, phone, created_at FROM officers WHERE id = ?',
      [req.officer.id]
    );
    if (officers.length === 0) {
      return res.status(404).json({ error: 'Officer profile not found.' });
    }
    return res.json(officers[0]);
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching profile.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  return res.json({ message: 'Logged out successfully.' });
});

module.exports = router;
