const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['member', 'librarian'], default: 'member' },
  membershipId: { type: String, unique: true, sparse: true },
  phone: String,
  address: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Auto-generate membershipId for members
userSchema.pre('save', function(next) {
  if (this.role === 'member' && !this.membershipId) {
    this.membershipId = 'MEM' + Date.now();
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
