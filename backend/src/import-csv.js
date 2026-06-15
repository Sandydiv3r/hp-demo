#!/usr/bin/env node
// Usage: node src/import-csv.js products-template.csv
require('dotenv').config();
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const csvFile = process.argv[2];
if (!csvFile) { console.error('Usage: node src/import-csv.js <file.csv>'); process.exit(1); }

const db = new DatabaseSync(path.resolve(__dirname, '../../data/master.db'));

const lines = fs.readFileSync(csvFile, 'utf8').trim().split('\n');
const headers = lines[0].split(',').map(h => h.trim());

const insert = db.prepare(`
  INSERT OR REPLACE INTO products
    (name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status, is_ai_pc, description, is_published)
  VALUES
    (@name, @sku, @part_number, @series, @category, @generation_tier, @release_year, @lifecycle_status, @is_ai_pc, @description, 1)
`);

let ok = 0, skip = 0;
db.exec('BEGIN');
for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;
  const values = line.split(',');
  const row = {};
  headers.forEach((h, idx) => row[h] = values[idx]?.trim() ?? null);
  if (!row.name || !row.sku) { console.warn(`Row ${i + 1}: missing name/sku — skipped`); skip++; continue; }
  row.is_ai_pc = row.is_ai_pc === '1' ? 1 : 0;
  row.release_year = row.release_year ? Number(row.release_year) : null;
  try { insert.run(row); ok++; }
  catch (e) { console.warn(`Row ${i + 1} error: ${e.message}`); skip++; }
}
db.exec('COMMIT');

// Re-export JSON for Next.js/Vercel
const products = db.prepare('SELECT * FROM products').all();
const specs = db.prepare('SELECT * FROM product_specs').all();
const firmware = db.prepare('SELECT * FROM firmware_versions').all();
const jsonPath = path.resolve(__dirname, '../../frontend/src/data/db.json');
fs.writeFileSync(jsonPath, JSON.stringify({ products, specs, firmware }));

console.log(`\n✅ Imported: ${ok} products, Skipped: ${skip}`);
console.log(`📦 Total in DB: ${db.prepare('SELECT COUNT(*) as c FROM products').get().c}`);
console.log(`🔄 frontend/src/data/db.json updated — commit & push to redeploy Vercel`);
