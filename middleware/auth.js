const jwt = require('jsonwebtoken');
const User = require('../models/User');
exports.protect = async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authenticated' });
    const { id } = jwt.verify(h.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || !user.isActive || user.isDeleted) return res.status(401).json({ message: 'Account unavailable' });
    req.user = user; next();
  } catch { res.status(401).json({ message: 'Invalid or expired token' }); }
};
// Backend RBAC: blocks the API itself, not just menus
exports.allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Forbidden' });
