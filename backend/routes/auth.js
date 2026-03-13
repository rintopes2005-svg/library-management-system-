const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, phone, address, role: 'member' });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      membershipId: user.membershipId,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      membershipId: user.membershipId,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get profile
router.get('/profile', protect, async (req, res) => {
  res.json(req.user);
});

// Seed librarian (run once)
router.post('/seed-librarian', async (req, res) => {
  try {
    const exists = await User.findOne({ role: 'librarian' });
    if (exists) return res.status(400).json({ message: 'Librarian already exists' });
    const librarian = await User.create({
      name: 'Admin Librarian',
      email: 'librarian@library.com',
      password: 'librarian123',
      role: 'librarian'
    });
    res.status(201).json({ message: 'Librarian created', email: librarian.email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
