const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_published = 1').get().c;
  const active = db.prepare("SELECT COUNT(*) as c FROM products WHERE lifecycle_status = 'Active' AND is_published = 1").get().c;
  const endOfSale = db.prepare("SELECT COUNT(*) as c FROM products WHERE lifecycle_status = 'End of Sale' AND is_published = 1").get().c;
  const endOfSupport = db.prepare("SELECT COUNT(*) as c FROM products WHERE lifecycle_status = 'End of Support' AND is_published = 1").get().c;
  const discontinued = db.prepare("SELECT COUNT(*) as c FROM products WHERE lifecycle_status = 'Discontinued' AND is_published = 1").get().c;
  const aiPc = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_ai_pc = 1 AND is_published = 1').get().c;
  const byCategory = db.prepare("SELECT category, COUNT(*) as count FROM products WHERE is_published = 1 GROUP BY category ORDER BY count DESC").all();
  const bySeries = db.prepare("SELECT series, COUNT(*) as count FROM products WHERE is_published = 1 GROUP BY series ORDER BY count DESC LIMIT 10").all();
  const byYear = db.prepare("SELECT release_year, COUNT(*) as count FROM products WHERE is_published = 1 AND release_year IS NOT NULL GROUP BY release_year ORDER BY release_year DESC").all();
  res.json({ total, active, endOfSale, endOfSupport, discontinued, aiPc, byCategory, bySeries, byYear });
});

module.exports = router;
