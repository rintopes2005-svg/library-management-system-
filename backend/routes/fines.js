const express = require('express');
const router = express.Router();
const Fine = require('../models/Fine');
const Issue = require('../models/Issue');
const { protect, librarianOnly } = require('../middleware/auth');

// Get all fines (librarian) or user's fines (member)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'member') query.member = req.user._id;

    const fines = await Fine.find(query)
      .populate({ path: 'issue', populate: { path: 'book', select: 'title author' } })
      .populate('member', 'name email membershipId')
      .sort({ createdAt: -1 });
    res.json(fines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Pay fine (librarian marks as paid)
router.put('/:id/pay', protect, librarianOnly, async (req, res) => {
  try {
    const fine = await Fine.findById(req.params.id);
    if (!fine) return res.status(404).json({ message: 'Fine not found' });
    fine.paid = true;
    fine.paidDate = new Date();
    await fine.save();

    // Update issue fine paid status
    await Issue.findByIdAndUpdate(fine.issue, { finePaid: true });

    res.json(fine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
