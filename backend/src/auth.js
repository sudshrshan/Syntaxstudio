const jwt = require('jsonwebtoken');
const sign = a => jwt.sign({ sub: a.id, u: a.username }, process.env.JWT_SECRET, { expiresIn: '8h' });
function requireAdmin(req, res, next) {
  const t = (req.headers.authorization || '').replace(/^Bearer /, '');
  try { req.admin = jwt.verify(t, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Unauthorised' }); }
}
module.exports = { sign, requireAdmin };
