const r = require('express').Router();
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { sign } = require('../auth');
const { str, bad } = require('../util');
const post = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
const login = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

r.get('/site', async (_q, res) => {
  const [s, j, u] = await Promise.all([
    pool.query('SELECT data FROM settings WHERE id=1'),
    pool.query('SELECT id,title,type,loc,description AS "desc",posted AS date FROM jobs ORDER BY id DESC'),
    pool.query('SELECT id,title,body,posted AS date FROM updates ORDER BY id DESC')]);
  const { name, email, mobile, li, x, ig } = s.rows[0].data;
  res.json({ settings: { name, email, mobile, li, x, ig }, jobs: j.rows, updates: u.rows });
});
r.post('/view', async (_q, res) => {
  await pool.query('INSERT INTO site_views(day,views) VALUES(CURRENT_DATE,1) ON CONFLICT(day) DO UPDATE SET views=site_views.views+1');
  res.json({ ok: true });
});
r.post('/updates/:id/view', async (q, res) => {
  await pool.query('UPDATE updates SET views=views+1 WHERE id=$1', [+q.params.id || 0]); res.json({ ok: true });
});
r.post('/messages', post, async (q, res) => {
  const b = q.body, name = str(b.name, 120), msg = str(b.msg, 3000);
  if (!name || !msg || !/^\S+@\S+\.\S+$/.test(str(b.email, 200))) return bad(res, 'Name, valid email and message are required');
  await pool.query('INSERT INTO messages(name,email,phone,service,budget,msg) VALUES($1,$2,$3,$4,$5,$6)',
    [name, str(b.email, 200), str(b.phone, 30), str(b.service, 100), str(b.budget, 60), msg]);
  res.status(201).json({ ok: true });
});
r.post('/applications', post, async (q, res) => {
  const b = q.body, name = str(b.name, 120), jobId = +b.jobId || 0;
  const job = await pool.query('SELECT title FROM jobs WHERE id=$1', [jobId]);
  if (!name || !job.rowCount || !/^\S+@\S+\.\S+$/.test(str(b.email, 200))) return bad(res, 'Invalid application');
  await pool.query('INSERT INTO applications(job_id,job_title,name,email,phone,link,note) VALUES($1,$2,$3,$4,$5,$6,$7)',
    [jobId, job.rows[0].title, name, str(b.email, 200), str(b.phone, 30), /^https?:\/\//.test(b.link || '') ? str(b.link, 300) : '', str(b.note, 2000)]);
  res.status(201).json({ ok: true });
});
r.post('/login', login, async (q, res) => {
  const { rows } = await pool.query('SELECT * FROM admins WHERE username=$1', [str(q.body.user, 100)]);
  const a = rows[0];
  if (!a || !(await bcrypt.compare(String(q.body.pass || ''), a.password_hash))) return res.status(401).json({ error: 'Incorrect user ID or password' });
  res.json({ token: sign(a) });
});
module.exports = r;
