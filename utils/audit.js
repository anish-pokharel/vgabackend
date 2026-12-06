const AuditLog = require('../models/AuditLog');
module.exports = (req, { action, module, recordId, previous, next }) =>
  AuditLog.create({ user: req.user?._id, username: req.user?.username, action, module,
    recordId: recordId && String(recordId), previous, next, ip: req.ip }).catch(console.error);
