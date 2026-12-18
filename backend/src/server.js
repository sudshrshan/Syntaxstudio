require('dotenv').config();
const express = require('express'), cors = require('cors'), helmet = require('helmet');
const { init } = require('./db');
if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) { console.error('JWT_SECRET and DATABASE_URL are required'); process.exit(1); }
const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.FRONTEND_URL || 'http://localhost:3000').split(',') }));
app.use(express.json({ limit: '100kb' }));
app.get('/health', (_q, res) => res.json({ ok: true }));
app.use('/api/public', require('./routes/public'));
app.use('/api/admin', require('./routes/admin'));
app.use((e, _q, res, _n) => { console.error(e); res.status(500).json({ error: 'Server error' }); });
init().then(() => app.listen(process.env.PORT || 4000, () => console.log('API on :' + (process.env.PORT || 4000))))
  .catch(e => { console.error('DB init failed', e); process.exit(1); });
module.exports = app;