const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, librarianOnly } = require('../middleware/auth');

// Get all members (librarian only)
router.get('/', protect, librarianOnly, async (req, res) => {
  try {
    const members = await User.find({ role: 'member' }).select('-password').sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get member by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const member = await User.findById(req.params.id).select('-password');
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update member
router.put('/:id', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id && req.user.role !== 'librarian') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const { password, role, ...updateData } = req.body;
    const member = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete member (librarian only)
router.delete('/:id', protect, librarianOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Member deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
