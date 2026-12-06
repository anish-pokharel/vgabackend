require('dotenv').config();
const mongoose = require('mongoose'); const User = require('../models/User');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ username: 'superadmin' })))
    await User.create({ name: 'Super Admin', username: 'superadmin', password: 'Admin@12345', role: 'super_admin' });
  console.log('Seeded: superadmin / Admin@12345 (change it after first login)'); process.exit();
})();
