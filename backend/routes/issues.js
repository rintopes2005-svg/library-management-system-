const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const Book = require('../models/Book');
const Fine = require('../models/Fine');
const { protect, librarianOnly } = require('../middleware/auth');

const FINE_PER_DAY = 5; // ₹5 per day
const MAX_BORROW = 3;

// Get all issues (librarian) or user's issues (member)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'member') query.member = req.user._id;

    const issues = await Issue.find(query)
      .populate('book', 'title author isbn')
      .populate('member', 'name email membershipId')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });

    // Update overdue status
    const now = new Date();
    for (let issue of issues) {
      if (issue.status === 'issued' && issue.dueDate < now) {
        issue.status = 'overdue';
        await issue.save();
      }
    }

    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Issue a book (librarian only)
router.post('/', protect, librarianOnly, async (req, res) => {
  try {
    const { bookId, memberId } = req.body;

    // Check book availability
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.availableCopies <= 0) return res.status(400).json({ message: 'No copies available' });

    // Check member borrow limit
    const activeIssues = await Issue.countDocuments({ member: memberId, status: { $in: ['issued', 'overdue'] } });
    if (activeIssues >= MAX_BORROW) {
      return res.status(400).json({ message: `Member has reached maximum borrow limit of ${MAX_BORROW} books` });
    }

    // Check if already borrowed this book
    const alreadyBorrowed = await Issue.findOne({ book: bookId, member: memberId, status: { $in: ['issued', 'overdue'] } });
    if (alreadyBorrowed) return res.status(400).json({ message: 'Member already has this book' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const issue = await Issue.create({ book: bookId, member: memberId, issuedBy: req.user._id, dueDate });

    // Reduce available copies
    book.availableCopies -= 1;
    await book.save();

    const populated = await issue.populate([
      { path: 'book', select: 'title author isbn' },
      { path: 'member', select: 'name email membershipId' }
    ]);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Return a book (librarian only)
router.put('/:id/return', protect, librarianOnly, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate('book member');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (issue.status === 'returned') return res.status(400).json({ message: 'Book already returned' });

    const now = new Date();
    issue.returnDate = now;
    issue.status = 'returned';

    // Calculate fine
    let fine = 0;
    let daysLate = 0;
    if (now > issue.dueDate) {
      daysLate = Math.ceil((now - issue.dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * FINE_PER_DAY;
      issue.fine = fine;

      await Fine.create({ issue: issue._id, member: issue.member._id, amount: fine, daysLate });
    }

    await issue.save();

    // Increase available copies
    await Book.findByIdAndUpdate(issue.book._id, { $inc: { availableCopies: 1 } });

    res.json({ ...issue.toObject(), calculatedFine: fine, daysLate });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get member's borrowing history
router.get('/my-history', protect, async (req, res) => {
  try {
    const issues = await Issue.find({ member: req.user._id })
      .populate('book', 'title author isbn category')
      .sort({ issueDate: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
