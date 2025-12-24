const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim(), role: 'admin' });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { sub: admin._id.toString(), role: 'admin', email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '8h' } // Extended to 8 hours for admin sessions
    );
    res.json({ token });
  } catch (e) {
    console.error('Admin login error:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
