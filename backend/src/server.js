require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { init } = require('./db');

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('JWT_SECRET and DATABASE_URL are required');
  if (!process.env.VERCEL) process.exit(1);
}

const app = express();
app.use(helmet());

const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
]);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.has(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));

// Health check runs BEFORE DB init so you can confirm the serverless function is alive
app.get('/', (_req, res) => res.json({ service: 'syntax-studio-api', ok: true }));
app.get('/health', (_req, res) => res.json({ ok: true }));

let initPromise;
function ensureDbInit() {
  if (!initPromise) {
    initPromise = init().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

app.use(async (_req, _res, next) => {
  try {
    await ensureDbInit();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/public', require('./routes/public'));
app.use('/api/admin', require('./routes/admin'));

// Temporary diagnostic error handler — remove `detail` once login works
app.use((e, _q, res, _n) => {
  console.error(e);
  res.status(500).json({
    error: 'Server error',
    code: e?.code || null,
    detail: e?.message || null,
  });
});

if (!process.env.VERCEL) {
  const port = process.env.PORT || 4000;
  ensureDbInit()
    .then(() => app.listen(port, () => console.log('API on :' + port)))
    .catch((e) => {
      console.error('DB init failed', e);
      process.exit(1);
    });
}

module.exports = app;