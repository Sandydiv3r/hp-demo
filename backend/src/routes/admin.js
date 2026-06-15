const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/logs', auth, (req, res) => {
  const { limit = 50, offset = 0 } = req.query;
  const logs = db.prepare(`
    SELECT e.*, a.username FROM edit_log e
    LEFT JOIN admin_users a ON e.user_id = a.id
    ORDER BY e.timestamp DESC LIMIT ? OFFSET ?
  `).all(parseInt(limit), parseInt(offset));
  const { total } = db.prepare('SELECT COUNT(*) as total FROM edit_log').get();
  res.json({ logs, total });
});

router.get('/products', auth, (req, res) => {
  const { limit = 50, offset = 0, q } = req.query;
  let where = [];
  const params = [];
  if (q) {
    where.push('(name LIKE ? OR sku LIKE ? OR part_number LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM products ${whereClause} ORDER BY updated_at DESC LIMIT ? OFFSET ?`).all(...params, parseInt(limit), parseInt(offset));
  const { total } = db.prepare(`SELECT COUNT(*) as total FROM products ${whereClause}`).get(...params);
  res.json({ products: rows, total });
});

module.exports = router;
