const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Public: search products
router.get('/search', (req, res) => {
  const { q, category, series, lifecycle, ai_pc, limit = 20, offset = 0 } = req.query;
  let where = ['p.is_published = 1'];
  const params = [];

  if (q) {
    where.push('(p.name LIKE ? OR p.sku LIKE ? OR p.part_number LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (category) { where.push('p.category = ?'); params.push(category); }
  if (series) { where.push('p.series = ?'); params.push(series); }
  if (lifecycle) { where.push('p.lifecycle_status = ?'); params.push(lifecycle); }
  if (ai_pc !== undefined) { where.push('p.is_ai_pc = ?'); params.push(ai_pc === 'true' ? 1 : 0); }

  const sql = `SELECT p.* FROM products p WHERE ${where.join(' AND ')} ORDER BY p.release_year DESC, p.name ASC LIMIT ? OFFSET ?`;
  const countSql = `SELECT COUNT(*) as total FROM products p WHERE ${where.join(' AND ')}`;

  const rows = db.prepare(sql).all(...params, parseInt(limit), parseInt(offset));
  const { total } = db.prepare(countSql).get(...params);
  res.json({ products: rows, total, limit: parseInt(limit), offset: parseInt(offset) });
});

// Public: autocomplete
router.get('/autocomplete', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json([]);
  const rows = db.prepare(
    `SELECT id, name, sku, series, category FROM products WHERE is_published = 1 AND (name LIKE ? OR sku LIKE ? OR part_number LIKE ?) LIMIT 8`
  ).all(`%${q}%`, `%${q}%`, `%${q}%`);
  res.json(rows);
});

// Public: get product by SKU
router.get('/sku/:sku', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE sku = ? AND is_published = 1').get(req.params.sku);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const specs = db.prepare('SELECT spec_key, spec_value FROM product_specs WHERE product_id = ?').all(product.id);
  const firmware = db.prepare('SELECT * FROM firmware_versions WHERE product_id = ? ORDER BY release_date DESC').all(product.id);
  const successor = product.successor_id ? db.prepare('SELECT id, name, sku FROM products WHERE id = ?').get(product.successor_id) : null;
  const predecessor = product.predecessor_id ? db.prepare('SELECT id, name, sku FROM products WHERE id = ?').get(product.predecessor_id) : null;
  res.json({ ...product, specs, firmware, successor, predecessor });
});

// Public: get product by ID
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_published = 1').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const specs = db.prepare('SELECT spec_key, spec_value FROM product_specs WHERE product_id = ?').all(product.id);
  const firmware = db.prepare('SELECT * FROM firmware_versions WHERE product_id = ? ORDER BY release_date DESC').all(product.id);
  const successor = product.successor_id ? db.prepare('SELECT id, name, sku FROM products WHERE id = ?').get(product.successor_id) : null;
  const predecessor = product.predecessor_id ? db.prepare('SELECT id, name, sku FROM products WHERE id = ?').get(product.predecessor_id) : null;
  res.json({ ...product, specs, firmware, successor, predecessor });
});

// Public: stats
router.get('/', (req, res) => {
  const { limit = 24, offset = 0, category, lifecycle, ai_pc } = req.query;
  let where = ['is_published = 1'];
  const params = [];
  if (category) { where.push('category = ?'); params.push(category); }
  if (lifecycle) { where.push('lifecycle_status = ?'); params.push(lifecycle); }
  if (ai_pc !== undefined) { where.push('is_ai_pc = ?'); params.push(ai_pc === 'true' ? 1 : 0); }
  const sql = `SELECT * FROM products WHERE ${where.join(' AND ')} ORDER BY release_year DESC, name ASC LIMIT ? OFFSET ?`;
  const countSql = `SELECT COUNT(*) as total FROM products WHERE ${where.join(' AND ')}`;
  const rows = db.prepare(sql).all(...params, parseInt(limit), parseInt(offset));
  const { total } = db.prepare(countSql).get(...params);
  res.json({ products: rows, total });
});

// Admin: create product
router.post('/', auth, (req, res) => {
  const { name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status, is_ai_pc, successor_id, predecessor_id, description, is_published } = req.body;
  const result = db.prepare(
    `INSERT INTO products (name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status, is_ai_pc, successor_id, predecessor_id, description, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status || 'Active', is_ai_pc ? 1 : 0, successor_id || null, predecessor_id || null, description, is_published !== false ? 1 : 0);
  db.prepare('INSERT INTO edit_log (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)').run(req.user.id, 'CREATE', 'products', result.lastInsertRowid, JSON.stringify(req.body));
  res.json({ id: result.lastInsertRowid });
});

// Admin: update product
router.put('/:id', auth, (req, res) => {
  const { name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status, is_ai_pc, successor_id, predecessor_id, description, is_published } = req.body;
  db.prepare(
    `UPDATE products SET name=?, sku=?, part_number=?, series=?, category=?, generation_tier=?, release_year=?, lifecycle_status=?, is_ai_pc=?, successor_id=?, predecessor_id=?, description=?, is_published=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`
  ).run(name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status, is_ai_pc ? 1 : 0, successor_id || null, predecessor_id || null, description, is_published ? 1 : 0, req.params.id);
  db.prepare('INSERT INTO edit_log (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)').run(req.user.id, 'UPDATE', 'products', req.params.id, JSON.stringify(req.body));
  res.json({ success: true });
});

// Admin: delete product
router.delete('/:id', auth, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  db.prepare('INSERT INTO edit_log (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)').run(req.user.id, 'DELETE', 'products', req.params.id, null);
  res.json({ success: true });
});

// Admin: add specs
router.post('/:id/specs', auth, (req, res) => {
  const { specs } = req.body;
  db.prepare('DELETE FROM product_specs WHERE product_id = ?').run(req.params.id);
  const insert = db.prepare('INSERT INTO product_specs (product_id, spec_key, spec_value) VALUES (?, ?, ?)');
  for (const [key, value] of Object.entries(specs)) {
    insert.run(req.params.id, key, value);
  }
  res.json({ success: true });
});

// Admin: add firmware
router.post('/:id/firmware', auth, (req, res) => {
  const { version, release_date, notes } = req.body;
  const result = db.prepare('INSERT INTO firmware_versions (product_id, version, release_date, notes) VALUES (?, ?, ?, ?)').run(req.params.id, version, release_date, notes);
  res.json({ id: result.lastInsertRowid });
});

module.exports = router;
