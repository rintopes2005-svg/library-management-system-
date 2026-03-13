const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: Date,
  status: { type: String, enum: ['issued', 'returned', 'overdue'], default: 'issued' },
  fine: { type: Number, default: 0 },
  finePaid: { type: Boolean, default: false }
});

// Auto-set dueDate to 14 days from issueDate
issueSchema.pre('save', function(next) {
  if (!this.dueDate) {
    const due = new Date(this.issueDate);
    due.setDate(due.getDate() + 14);
    this.dueDate = due;
  }
  next();
});

module.exports = mongoose.model('Issue', issueSchema);
