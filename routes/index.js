const r = require('express').Router();
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { protect, allow } = require('../middleware/auth');
const { validate } = require('../middleware/error');
const auth = require('../controllers/auth');
const users = require('../controllers/users');
const { ROLES } = require('../models/User');
r.post('/auth/login', body('username').notEmpty(), body('password').notEmpty(), validate, auth.login);
r.post('/auth/register', rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { message: 'Too many registrations, try later' } }),
  body('name').trim().notEmpty(), body('username').trim().isLength({ min: 3 }).matches(/^[a-zA-Z0-9_.]+$/),
  body('email').optional({ checkFalsy: true }).isEmail(), body('password').isLength({ min: 8 }), validate, auth.register);
r.get('/auth/me', protect, auth.me);
r.post('/auth/change-password', protect, body('newPassword').isLength({ min: 8 }), validate, auth.changePassword);
const userRules = [body('name').notEmpty(), body('username').isLength({ min: 3 }), body('password').isLength({ min: 8 }), body('role').isIn(ROLES), validate];
r.get('/users', protect, allow('super_admin', 'admin'), users.list);
r.post('/users', protect, allow('super_admin', 'admin'), userRules, users.create);
r.put('/users/:id', protect, allow('super_admin', 'admin'), users.update);
r.delete('/users/:id', protect, allow('super_admin'), users.remove);
r.get('/audit-logs', protect, allow('super_admin'), users.auditLogs);
r.get('/dashboard/summary', protect, users.dashboard);
module.exports = r;
