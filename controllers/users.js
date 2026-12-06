const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const audit = require('../utils/audit');
exports.list = async (req, res, next) => {
  try {
    const page = +req.query.page || 1, limit = Math.min(+req.query.limit || 10, 100);
    const q = { isDeleted: false };
    if (req.query.role) q.role = req.query.role;
    if (req.query.search) q.$or = [{ name: new RegExp(req.query.search, 'i') }, { username: new RegExp(req.query.search, 'i') }];
    const [items, total] = await Promise.all([
      User.find(q).sort('-createdAt').skip((page - 1) * limit).limit(limit), User.countDocuments(q)]);
    res.json({ items, total, page, limit });
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try {
    if (req.body.role === 'super_admin' && req.user.role !== 'super_admin') return res.status(403).json({ message: 'Only Super Admin can create Super Admins' });
    const u = await User.create(req.body);
    audit(req, { action: 'CREATE', module: 'users', recordId: u._id, next: { username: u.username, role: u.role } });
    res.status(201).json(u);
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const u = await User.findOne({ _id: req.params.id, isDeleted: false }).select('+password');
    if (!u) return res.status(404).json({ message: 'Not found' });
    if ((u.role === 'super_admin' || req.body.role === 'super_admin') && req.user.role !== 'super_admin') return res.status(403).json({ message: 'Forbidden' });
    const previous = { name: u.name, role: u.role, isActive: u.isActive };
    ['name', 'email', 'role', 'isActive', 'password'].forEach(k => { if (req.body[k] !== undefined && req.body[k] !== '') u[k] = req.body[k]; });
    await u.save();
    audit(req, { action: 'UPDATE', module: 'users', recordId: u._id, previous, next: { name: u.name, role: u.role, isActive: u.isActive } });
    res.json(u);
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => { // soft delete
  try {
    if (String(req.user._id) === req.params.id) return res.status(400).json({ message: 'You cannot delete yourself' });
    const u = await User.findByIdAndUpdate(req.params.id, { isDeleted: true, isActive: false });
    if (!u) return res.status(404).json({ message: 'Not found' });
    audit(req, { action: 'DEACTIVATE', module: 'users', recordId: u._id });
    res.json({ message: 'User deactivated' });
  } catch (e) { next(e); }
};
exports.auditLogs = async (req, res, next) => {
  try {
    const page = +req.query.page || 1, limit = Math.min(+req.query.limit || 20, 100);
    const [items, total] = await Promise.all([
      AuditLog.find().sort('-createdAt').skip((page - 1) * limit).limit(limit), AuditLog.countDocuments()]);
    res.json({ items, total, page, limit });
  } catch (e) { next(e); }
};
exports.dashboard = async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, byRole] = await Promise.all([
      User.countDocuments({ isDeleted: false }), User.countDocuments({ isDeleted: false, isActive: true }),
      User.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: '$role', count: { $sum: 1 } } }])]);
    res.json({ totalUsers, activeUsers, byRole });
  } catch (e) { next(e); }
};
