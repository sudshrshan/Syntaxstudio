const r = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { requireAdmin } = require('../auth');
const { str, url, isDate, bad } = require('../util');
r.use(requireAdmin);
const id = q => +q.params.id || 0;
const ok = res => res.json({ ok: true });

// ---- dashboard
const series = sql => pool.query(`SELECT to_char(d,'MM-DD') AS l, COALESCE(c,0)::int AS v FROM generate_series(CURRENT_DATE-6,CURRENT_DATE,'1 day') d LEFT JOIN (${sql}) x ON x.day=d::date ORDER BY d`).then(x => x.rows);
r.get('/stats', async (_q, res) => {
  const t = await pool.query(`SELECT (SELECT COALESCE(SUM(views),0) FROM site_views)::int AS "siteViews",(SELECT COALESCE(SUM(views),0) FROM updates)::int AS "updateViews",
   (SELECT count(*) FROM messages)::int AS messages,(SELECT count(*) FROM invoices)::int AS invoices,(SELECT count(*) FROM applications)::int AS applications,
   (SELECT count(*) FROM messages WHERE NOT is_read)::int AS unread`);
  const [site, msgs, invs, ups] = await Promise.all([
    series('SELECT day, views AS c FROM site_views'),
    series('SELECT created_at::date AS day, count(*) AS c FROM messages GROUP BY 1'),
    series('SELECT created_at::date AS day, count(*) AS c FROM invoices GROUP BY 1'),
    pool.query('SELECT title,views FROM updates ORDER BY id DESC LIMIT 8')]);
  res.json({ totals: t.rows[0], site, msgs, invs, updates: ups.rows });
});

// ---- jobs
r.get('/jobs', async (_q, res) => res.json((await pool.query('SELECT id,title,type,loc,description AS "desc",posted AS date FROM jobs ORDER BY id DESC')).rows));
r.post('/jobs', async (q, res) => {
  const b = q.body; if (!str(b.title) || !str(b.desc)) return bad(res, 'Title and description required');
  await pool.query('INSERT INTO jobs(title,type,loc,description) VALUES($1,$2,$3,$4)', [str(b.title, 150), str(b.type, 100), str(b.loc, 100), str(b.desc, 3000)]); res.status(201).json({ ok: true });
});
r.delete('/jobs/:id', async (q, res) => { await pool.query('DELETE FROM jobs WHERE id=$1', [id(q)]); ok(res); });

// ---- technical updates
r.get('/updates', async (_q, res) => res.json((await pool.query('SELECT id,title,body,posted AS date,views FROM updates ORDER BY id DESC')).rows));
r.post('/updates', async (q, res) => {
  const b = q.body; if (!str(b.title) || !str(b.body)) return bad(res, 'Title and content required');
  await pool.query('INSERT INTO updates(title,body) VALUES($1,$2)', [str(b.title, 200), str(b.body, 10000)]); res.status(201).json({ ok: true });
});
r.delete('/updates/:id', async (q, res) => { await pool.query('DELETE FROM updates WHERE id=$1', [id(q)]); ok(res); });

// ---- applications
r.get('/applications', async (_q, res) => res.json((await pool.query('SELECT id,job_title AS job,name,email,phone,link,note,created_at::date AS date FROM applications ORDER BY id DESC')).rows));
r.delete('/applications/:id', async (q, res) => { await pool.query('DELETE FROM applications WHERE id=$1', [id(q)]); ok(res); });

// ---- messages / website orders
r.get('/messages', async (_q, res) => res.json((await pool.query('SELECT id,name,email,phone,service,budget,msg,is_read AS read,created_at::date AS date FROM messages ORDER BY id DESC')).rows));
r.patch('/messages/:id/read', async (q, res) => { await pool.query('UPDATE messages SET is_read=NOT is_read WHERE id=$1', [id(q)]); ok(res); });
r.delete('/messages/:id', async (q, res) => { await pool.query('DELETE FROM messages WHERE id=$1', [id(q)]); ok(res); });

// ---- invoices
const INV = `SELECT id,inv_no AS no,name,phone,email,pin,address AS addr,inv_date AS date,due_date AS due,advance AS adv,items,created_at::date AS created FROM invoices`;
r.get('/invoices', async (_q, res) => res.json((await pool.query(INV + ' ORDER BY id DESC')).rows));
r.post('/invoices', async (q, res) => {
  const b = q.body, items = (Array.isArray(b.items) ? b.items : []).slice(0, 20).map(i => ({ d: str(i.d, 200), sub: str(i.sub, 200), rate: Math.max(0, +i.rate || 0), qty: Math.max(1, +i.qty || 1) })).filter(i => i.d);
  if (!str(b.name) || !items.length) return bad(res, 'Client name and at least one item required');
  if (!/^\d{6}$/.test(str(b.pin, 6))) return bad(res, 'Pincode must be 6 digits');
  if (!isDate(b.date) || !isDate(b.due)) return bad(res, 'Valid invoice and due dates required');
  const { rows } = await pool.query(`INSERT INTO invoices(inv_no,name,phone,email,pin,address,inv_date,due_date,advance,items)
   VALUES('INV-'||lpad(nextval('inv_seq')::text,3,'0'),$1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [str(b.name, 150), str(b.phone, 30), str(b.email, 200), str(b.pin, 6), str(b.addr, 400), b.date, b.due, Math.max(0, +b.adv || 0), JSON.stringify(items)]);
  res.status(201).json((await pool.query(INV + ' WHERE id=$1', [rows[0].id])).rows[0]);
});
r.delete('/invoices/:id', async (q, res) => { await pool.query('DELETE FROM invoices WHERE id=$1', [id(q)]); ok(res); });

// ---- settings (login, public contact, socials, invoice/bank details)
const FIELDS = ['name', 'email', 'mobile', 'pan', 'accName', 'bank', 'accNo', 'ifsc', 'upi', 'addr', 'iphone'];
r.get('/settings', async (q, res) => {
  const s = (await pool.query('SELECT data FROM settings WHERE id=1')).rows[0].data;
  res.json({ ...s, username: q.admin.u });
});
r.put('/settings', async (q, res) => {
  const b = q.body, cur = (await pool.query('SELECT data FROM settings WHERE id=1')).rows[0].data, data = { ...cur };
  FIELDS.forEach(k => { if (b[k] !== undefined) data[k] = str(b[k], 300); });
  ['li', 'x', 'ig'].forEach(k => { if (b[k] !== undefined) data[k] = url(b[k]); });
  await pool.query('UPDATE settings SET data=$1 WHERE id=1', [data]);
  const user = str(b.username, 60);
  if (user) {
    if (b.password) {
      if (String(b.password).length < 8) return bad(res, 'Password must be at least 8 characters');
      await pool.query('UPDATE admins SET username=$1,password_hash=$2 WHERE id=$3', [user, await bcrypt.hash(String(b.password), 12), q.admin.sub]);
    } else await pool.query('UPDATE admins SET username=$1 WHERE id=$2', [user, q.admin.sub]);
  }
  ok(res);
});
module.exports = r;
