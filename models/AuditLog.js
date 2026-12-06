const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  username: String, action: String, module: String, recordId: String,
  previous: mongoose.Schema.Types.Mixed, next: mongoose.Schema.Types.Mixed, ip: String,
}, { timestamps: { createdAt: true, updatedAt: false } });
// audit logs are append-only
['updateOne','findOneAndUpdate','updateMany','deleteOne','deleteMany','findOneAndDelete'].forEach(h =>
  schema.pre(h, function () { throw new Error('Audit logs are immutable'); }));
module.exports = mongoose.model('AuditLog', schema);
