const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema({
  issue: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  daysLate: { type: Number, required: true },
  paid: { type: Boolean, default: false },
  paidDate: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Fine', fineSchema);
