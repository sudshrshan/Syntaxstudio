const { Pool, types } = require('pg');
types.setTypeParser(1082, v => v);        // DATE -> 'YYYY-MM-DD'
types.setTypeParser(1700, parseFloat);    // NUMERIC -> number
types.setTypeParser(20, parseInt);        // BIGINT -> number

const isLocal =
  !process.env.DATABASE_URL ||
  process.env.DATABASE_URL.includes('localhost') ||
  process.env.DATABASE_URL.includes('127.0.0.1');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: process.env.VERCEL ? 2 : 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
});

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins(id SERIAL PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings(id INT PRIMARY KEY DEFAULT 1, data JSONB NOT NULL);
CREATE TABLE IF NOT EXISTS jobs(id SERIAL PRIMARY KEY, title TEXT NOT NULL, type TEXT, loc TEXT, description TEXT, posted DATE DEFAULT CURRENT_DATE);
CREATE TABLE IF NOT EXISTS updates(id SERIAL PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, posted DATE DEFAULT CURRENT_DATE, views INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS applications(id SERIAL PRIMARY KEY, job_id INT REFERENCES jobs(id) ON DELETE SET NULL, job_title TEXT, name TEXT NOT NULL, email TEXT, phone TEXT, link TEXT, note TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS messages(id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT, phone TEXT, service TEXT, budget TEXT, msg TEXT, is_read BOOLEAN DEFAULT false, created_at TIMESTAMPTZ DEFAULT now());
CREATE SEQUENCE IF NOT EXISTS inv_seq;
CREATE TABLE IF NOT EXISTS invoices(id SERIAL PRIMARY KEY, inv_no TEXT UNIQUE NOT NULL, name TEXT NOT NULL, phone TEXT, email TEXT, pin TEXT, address TEXT, inv_date DATE, due_date DATE, advance NUMERIC DEFAULT 0, items JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS site_views(day DATE PRIMARY KEY, views INT DEFAULT 0);`;

const DEFAULT_SETTINGS = {
  name: 'Aditya Kumar', email: 'adityavijaya5560@gmail.com', mobile: '+91 89208 05902',
  li: '', x: '', ig: '', pan: '', accName: 'Aditya Kumar', bank: '', accNo: '',
  ifsc: '', upi: '', addr: 'East Delhi, Delhi 110096, India', iphone: '+91 89208 05902'
};

let initialized = false;

async function init() {
  if (initialized) return;
  await pool.query(SCHEMA);
  await pool.query(
    'INSERT INTO settings(id,data) VALUES(1,$1) ON CONFLICT DO NOTHING',
    [DEFAULT_SETTINGS]
  );
  const { rowCount } = await pool.query('SELECT 1 FROM admins LIMIT 1');
  if (!rowCount) {
    const bcrypt = require('bcryptjs');
    const u = process.env.ADMIN_USER || 'admin';
    const p = process.env.ADMIN_PASS || 'ChangeMe@123';
    const hash = await bcrypt.hash(p, 12);
    await pool.query(
      'INSERT INTO admins(username,password_hash) VALUES($1,$2) ON CONFLICT (username) DO NOTHING',
      [u, hash]
    );
    console.log(`Seeded admin user "${u}" - change the password in Admin > Settings.`);
  }
  initialized = true;
}

module.exports = { pool, init };
