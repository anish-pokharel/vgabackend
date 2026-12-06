const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const ROLES = ['super_admin', 'admin', 'receptionist', 'staff', 'teacher'];
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  password: { type: String, required: true, select: false, minlength: 8 },
  role: { type: String, enum: ROLES, default: 'staff', index: true },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  loginHistory: [{ at: Date, ip: String, success: Boolean }],
}, { timestamps: true });
schema.pre('save', async function (next) {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
  next();
});
schema.methods.matches = function (p) { return bcrypt.compare(p, this.password); };
schema.set('toJSON', { transform: (_, o) => { delete o.password; delete o.loginHistory; return o; } });
module.exports = mongoose.model('User', schema);
module.exports.ROLES = ROLES;
