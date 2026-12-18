const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const url = v => (/^https:\/\//.test(str(v, 300)) ? str(v, 300) : '');
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v);
const bad = (res, msg) => res.status(400).json({ error: msg });
module.exports = { str, url, isDate, bad };
