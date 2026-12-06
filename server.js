require('dotenv').config();
const express = require('express'), cors = require('cors'), helmet = require('helmet'), morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connect = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');
const app = express();
app.set('trust proxy', 1);
app.use(helmet()); app.use(cors({ origin: process.env.CLIENT_URL })); app.use(express.json({ limit: '1mb' })); app.use(morgan('dev'));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { message: 'Too many login attempts' } }));
app.get('/api/health', (q, s) => s.json({ ok: true }));
app.use('/api', require('./routes'));
app.use(notFound); app.use(errorHandler);
connect().then(() => app.listen(process.env.PORT || 5000, () => console.log('API on port', process.env.PORT || 5000)))
  .catch(e => { console.error(e); process.exit(1); });
