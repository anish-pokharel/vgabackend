const jwt = require('jsonwebtoken');
const User = require('../models/User');
const audit = require('../utils/audit');
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username.toLowerCase(), isDeleted: false }).select('+password');
    const ok = user && user.isActive && await user.matches(password);
    if (user) { user.loginHistory.push({ at: new Date(), ip: req.ip, success: !!ok }); user.loginHistory = user.loginHistory.slice(-50); await user.save(); }
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
    req.user = user; audit(req, { action: 'LOGIN', module: 'auth', recordId: user._id });
    res.json({ token, user });
  } catch (e) { next(e); }
};
exports.me = (req, res) => res.json({ user: req.user });
exports.changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matches(req.body.currentPassword))) return res.status(400).json({ message: 'Current password is wrong' });
    user.password = req.body.newPassword; await user.save();
    audit(req, { action: 'CHANGE_PASSWORD', module: 'auth', recordId: user._id });
    res.json({ message: 'Password updated' });
  } catch (e) { next(e); }
};

// Public self-registration: always creates an INACTIVE staff account; an admin must approve it.
exports.register = async (req, res, next) => {
  try {
    const { name, username, email, password } = req.body;
    const user = await User.create({ name, username, email, password, role: 'staff', isActive: false });
    req.user = user; audit(req, { action: 'REGISTER_REQUEST', module: 'auth', recordId: user._id, next: { username } });
    res.status(201).json({ message: 'Registration submitted. An administrator must approve your account before you can log in.' });
  } catch (e) { next(e); }
};
