const express = require('express');
const db = require('../db');

const router = express.Router();

// Fleet analysis: POST array of SKUs/part numbers, return lifecycle report
router.post('/analyze', (req, res) => {
  const { identifiers } = req.body; // array of strings (SKU or part number)
  if (!Array.isArray(identifiers) || !identifiers.length) {
    return res.status(400).json({ error: 'identifiers array required' });
  }

  const results = identifiers.map(id => {
    const trimmed = id.trim();
    const product = db.prepare(
      'SELECT id, name, sku, part_number, series, category, lifecycle_status, release_year, is_ai_pc FROM products WHERE sku = ? OR part_number = ?'
    ).get(trimmed, trimmed);

    if (!product) return { identifier: trimmed, found: false };

    const successor = product.successor_id
      ? db.prepare('SELECT id, name, sku FROM products WHERE id = ?').get(product.successor_id)
      : null;

    return { identifier: trimmed, found: true, ...product, successor };
  });

  const found = results.filter(r => r.found);
  const summary = {
    total: identifiers.length,
    found: found.length,
    notFound: identifiers.length - found.length,
    active: found.filter(r => r.lifecycle_status === 'Active').length,
    endOfSale: found.filter(r => r.lifecycle_status === 'End of Sale').length,
    endOfSupport: found.filter(r => r.lifecycle_status === 'End of Support').length,
    discontinued: found.filter(r => r.lifecycle_status === 'Discontinued').length,
  };

  res.json({ results, summary });
});

module.exports = router;
