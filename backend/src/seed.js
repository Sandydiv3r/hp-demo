require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

console.log('Seeding HP Navigator database...');

// Admin user
const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin');
if (!existingAdmin) {
  db.prepare('INSERT INTO admin_users (username, password_hash, must_change_password) VALUES (?, ?, 1)')
    .run('admin', bcrypt.hashSync('hpnav2024', 10));
  console.log('Admin user created');
}

const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products (name, sku, part_number, series, category, generation_tier, release_year, lifecycle_status, is_ai_pc, description, is_published)
  VALUES (@name, @sku, @part_number, @series, @category, @generation_tier, @release_year, @lifecycle_status, @is_ai_pc, @description, 1)
`);

const insertSpec = db.prepare('INSERT OR REPLACE INTO product_specs (product_id, spec_key, spec_value) VALUES (?, ?, ?)');
const insertFirmware = db.prepare('INSERT OR IGNORE INTO firmware_versions (product_id, version, release_date, notes) VALUES (?, ?, ?, ?)');

const products = [
  // ============ OMNIBOOK ULTRA (Flagship Consumer) ============
  { name: 'HP OmniBook Ultra 14 (2025)', sku: 'OB-ULTRA-14-2025', part_number: '9C9F5UA', series: 'OmniBook Ultra', category: 'Laptop', generation_tier: 'Ultra', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'HP flagship AI laptop with AMD Ryzen AI 9 HX 375. Successor to HP Spectre x360.' },
  { name: 'HP OmniBook Ultra 14 OLED (2025)', sku: 'OB-ULTRA-14-OLED-2025', part_number: '9C9F6UA', series: 'OmniBook Ultra', category: 'Laptop', generation_tier: 'Ultra', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'OLED display flagship with AMD Ryzen AI 9 HX 375 and 3K OLED touch display.' },
  { name: 'HP OmniBook Ultra Flip 14 (2025)', sku: 'OB-ULTRA-FLIP-14-2025', part_number: '9C9G1UA', series: 'OmniBook Ultra', category: '2-in-1', generation_tier: 'Ultra', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: '360-degree convertible flagship, successor to HP Spectre x360 14.' },

  // ============ OMNIBOOK X (Premium Consumer) ============
  { name: 'HP OmniBook X 14 (2024)', sku: 'OB-X-14-2024', part_number: '8Y4D2UA', series: 'OmniBook X', category: 'Laptop', generation_tier: 'X', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Snapdragon X Elite powered premium laptop. First HP Copilot+ PC.' },
  { name: 'HP OmniBook X 14 (2025)', sku: 'OB-X-14-2025', part_number: '9A7C3UA', series: 'OmniBook X', category: 'Laptop', generation_tier: 'X', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Snapdragon X Elite 2025 refresh with improved battery life and performance.' },
  { name: 'HP OmniBook X 16 (2025)', sku: 'OB-X-16-2025', part_number: '9A7C4UA', series: 'OmniBook X', category: 'Laptop', generation_tier: 'X', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Large screen premium AI laptop with Snapdragon X Elite.' },

  // ============ OMNIBOOK 7 (Upper-mid Consumer) ============
  { name: 'HP OmniBook 7 14 (2024)', sku: 'OB7-14-2024', part_number: '9E5K2UA', series: 'OmniBook 7', category: 'Laptop', generation_tier: '7', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Intel Core Ultra 5 125H powered upper-mid consumer laptop, successor to HP Envy.' },
  { name: 'HP OmniBook 7 16 (2024)', sku: 'OB7-16-2024', part_number: '9E5K3UA', series: 'OmniBook 7', category: 'Laptop', generation_tier: '7', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: '16-inch upper-mid laptop with Intel Core Ultra 7 155H.' },
  { name: 'HP OmniBook 7 14 (2025)', sku: 'OB7-14-2025', part_number: '9F2M1UA', series: 'OmniBook 7', category: 'Laptop', generation_tier: '7', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Intel Core Ultra 7 256V (Lunar Lake) powered 2025 model.' },

  // ============ OMNIBOOK 5 (Mid Consumer) ============
  { name: 'HP OmniBook 5 14 (2024)', sku: 'OB5-14-2024', part_number: '9A1P2UA', series: 'OmniBook 5', category: 'Laptop', generation_tier: '5', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Mid-range consumer laptop, successor to HP Pavilion 14.' },
  { name: 'HP OmniBook 5 15 (2024)', sku: 'OB5-15-2024', part_number: '9A1P3UA', series: 'OmniBook 5', category: 'Laptop', generation_tier: '5', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Mid-range 15-inch consumer laptop, successor to HP Pavilion 15.' },
  { name: 'HP OmniBook 5 16 (2024)', sku: 'OB5-16-2024', part_number: '9A1P4UA', series: 'OmniBook 5', category: 'Laptop', generation_tier: '5', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Mid-range 16-inch consumer laptop.' },
  { name: 'HP OmniBook 5 14 AMD (2025)', sku: 'OB5-14-AMD-2025', part_number: '9G3N1UA', series: 'OmniBook 5', category: 'Laptop', generation_tier: '5', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'AMD Ryzen AI 5 340 powered mid-range AI laptop.' },

  // ============ OMNIBOOK 3 (Entry Consumer) ============
  { name: 'HP OmniBook 3 14 (2025)', sku: 'OB3-14-2025', part_number: '9H1K2UA', series: 'OmniBook 3', category: 'Laptop', generation_tier: '3', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Entry-level consumer laptop for everyday productivity.' },
  { name: 'HP OmniBook 3 15 (2025)', sku: 'OB3-15-2025', part_number: '9H1K3UA', series: 'OmniBook 3', category: 'Laptop', generation_tier: '3', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Entry-level 15-inch consumer laptop.' },

  // ============ OMNISTUDIO (Consumer AIOs) ============
  { name: 'HP OmniStudio X 27 (2024)', sku: 'OS-X-27-2024', part_number: '9D3K1UA', series: 'OmniStudio', category: 'All-in-One', generation_tier: 'X', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Premium 27-inch all-in-one, successor to HP Envy AIO 27.' },
  { name: 'HP OmniStudio 7 27 (2025)', sku: 'OS7-27-2025', part_number: '9F4M1UA', series: 'OmniStudio', category: 'All-in-One', generation_tier: '7', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Upper-mid 27-inch AI all-in-one with Intel Core Ultra 7.' },
  { name: 'HP OmniStudio 5 24 (2025)', sku: 'OS5-24-2025', part_number: '9F4M2UA', series: 'OmniStudio', category: 'All-in-One', generation_tier: '5', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Mid-range 24-inch all-in-one for home and office.' },

  // ============ OMNIDESK (Consumer Towers) ============
  { name: 'HP OmniDesk Pro 2000 (2025)', sku: 'OD-PRO-2000-2025', part_number: '9G5N2UA', series: 'OmniDesk', category: 'Desktop', generation_tier: 'Pro', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Consumer tower desktop with Intel Core i7-14700.' },

  // ============ ELITEBOOK ULTRA (Commercial Flagship) ============
  { name: 'HP EliteBook Ultra G1i 14 (2024)', sku: 'EB-ULTRA-G1-14', part_number: '9C3M1UC', series: 'EliteBook Ultra', category: 'Laptop', generation_tier: 'Ultra', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Commercial flagship laptop with Intel Core Ultra 7, successor to HP Dragonfly.' },
  { name: 'HP EliteBook Ultra G1q 14 (2024)', sku: 'EB-ULTRA-G1Q-14', part_number: '9C3M2UC', series: 'EliteBook Ultra', category: 'Laptop', generation_tier: 'Ultra', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Snapdragon X Elite commercial flagship with Qualcomm NPU.' },
  { name: 'HP EliteBook Ultra G1i 14 (2025)', sku: 'EB-ULTRA-G2-14', part_number: '9F1K2UC', series: 'EliteBook Ultra', category: 'Laptop', generation_tier: 'Ultra', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Intel Core Ultra 7 268V (Arrow Lake-H) commercial flagship.' },

  // ============ ELITEBOOK X (Premium Commercial) ============
  { name: 'HP EliteBook X G1i 13 (2024)', sku: 'EB-X-G1-13', part_number: '8L3K1UC', series: 'EliteBook X', category: 'Laptop', generation_tier: 'X', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Premium commercial 13-inch laptop with Intel Core Ultra 5.' },
  { name: 'HP EliteBook X 360 13 G1i (2024)', sku: 'EB-X360-G1-13', part_number: '8L3K2UC', series: 'EliteBook X', category: '2-in-1', generation_tier: 'X', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Premium commercial convertible 13-inch laptop.' },
  { name: 'HP EliteBook X 14 G1i (2025)', sku: 'EB-X-G1-14-2025', part_number: '9G2M1UC', series: 'EliteBook X', category: 'Laptop', generation_tier: 'X', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Premium commercial 14-inch AI laptop.' },

  // ============ ELITEBOOK 8 (Upper Commercial) ============
  { name: 'HP EliteBook 840 G11 (2024)', sku: 'EB-840-G11', part_number: '8L2J1UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Upper commercial 14-inch laptop with Intel Core Ultra 5 or 7.' },
  { name: 'HP EliteBook 860 G11 (2024)', sku: 'EB-860-G11', part_number: '8L2J2UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: '16-inch upper commercial laptop with Intel Core Ultra 7 165H.' },
  { name: 'HP EliteBook 830 G11 (2024)', sku: 'EB-830-G11', part_number: '8L2J3UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: '13-inch compact upper commercial laptop.' },
  { name: 'HP EliteBook 840 G12 (2025)', sku: 'EB-840-G12', part_number: '9G1L1UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Intel Core Ultra 7 268H powered 2025 commercial laptop.' },
  { name: 'HP EliteBook 860 G12 (2025)', sku: 'EB-860-G12', part_number: '9G1L2UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: '16-inch 2025 commercial flagship with Intel Core Ultra 9.' },
  { name: 'HP EliteBook 835 G11 (2024)', sku: 'EB-835-G11', part_number: '8M3K1UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'AMD Ryzen 7 8840U powered 13-inch commercial laptop.' },
  { name: 'HP EliteBook 845 G11 (2024)', sku: 'EB-845-G11', part_number: '8M3K2UC', series: 'EliteBook 8', category: 'Laptop', generation_tier: '8', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'AMD Ryzen 7 8840U powered 14-inch commercial laptop.' },

  // ============ ELITEBOOK 6 (Mid Commercial) ============
  { name: 'HP EliteBook 640 G11 (2024)', sku: 'EB-640-G11', part_number: '8L1H1UC', series: 'EliteBook 6', category: 'Laptop', generation_tier: '6', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '14-inch mid-commercial laptop with Intel Core Ultra 5 125U.' },
  { name: 'HP EliteBook 660 G11 (2024)', sku: 'EB-660-G11', part_number: '8L1H2UC', series: 'EliteBook 6', category: 'Laptop', generation_tier: '6', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '16-inch mid-commercial laptop.' },
  { name: 'HP EliteBook 630 G11 (2024)', sku: 'EB-630-G11', part_number: '8L1H3UC', series: 'EliteBook 6', category: 'Laptop', generation_tier: '6', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '13-inch mid-commercial laptop for field workers.' },
  { name: 'HP EliteBook 640 G12 (2025)', sku: 'EB-640-G12', part_number: '9F3K1UC', series: 'EliteBook 6', category: 'Laptop', generation_tier: '6', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Intel Core Ultra 5 226U powered 2025 mid-commercial laptop.' },

  // ============ PROBOOK 4 (Channel Commercial) ============
  { name: 'HP ProBook 445 G11 (2024)', sku: 'PB-445-G11', part_number: '8B3H2UC', series: 'ProBook 4', category: 'Laptop', generation_tier: '4', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'AMD Ryzen 7 7730U powered channel commercial laptop.' },
  { name: 'HP ProBook 465 G11 (2024)', sku: 'PB-465-G11', part_number: '8B3H3UC', series: 'ProBook 4', category: 'Laptop', generation_tier: '4', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '16-inch AMD-powered channel commercial laptop.' },
  { name: 'HP ProBook 440 G11 (2024)', sku: 'PB-440-G11', part_number: '8A4G1UC', series: 'ProBook 4', category: 'Laptop', generation_tier: '4', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Intel Core 5 120U powered channel commercial laptop.' },
  { name: 'HP ProBook 460 G11 (2024)', sku: 'PB-460-G11', part_number: '8A4G2UC', series: 'ProBook 4', category: 'Laptop', generation_tier: '4', release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '16-inch Intel channel commercial laptop.' },
  { name: 'HP ProBook 445 G12 (2025)', sku: 'PB-445-G12', part_number: '9C2J1UC', series: 'ProBook 4', category: 'Laptop', generation_tier: '4', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'AMD Ryzen AI 5 365 powered 2025 ProBook.' },
  { name: 'HP ProBook 440 G12 (2025)', sku: 'PB-440-G12', part_number: '9C2J2UC', series: 'ProBook 4', category: 'Laptop', generation_tier: '4', release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Intel Core 5 225U powered 2025 ProBook.' },

  // ============ PROBOOK 2 (Entry Commercial) ============
  { name: 'HP ProBook 240 G9 (2022)', sku: 'PB-240-G9', part_number: '6S7B3PA', series: 'ProBook 2', category: 'Laptop', generation_tier: '2', release_year: 2022, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Entry commercial laptop with Intel Core i5-1235U.' },
  { name: 'HP ProBook 240 G10 (2023)', sku: 'PB-240-G10', part_number: '7L749PA', series: 'ProBook 2', category: 'Laptop', generation_tier: '2', release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Entry commercial laptop with Intel Core i5-1334U.' },
  { name: 'HP ProBook 245 G10 (2023)', sku: 'PB-245-G10', part_number: '7L750PA', series: 'ProBook 2', category: 'Laptop', generation_tier: '2', release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Entry commercial AMD laptop with Ryzen 5 7520U.' },

  // ============ HP OMEN (Gaming) ============
  { name: 'HP Omen 16 (2024)', sku: 'OMEN-16-2024', part_number: '8B612AV', series: 'Omen', category: 'Gaming', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '16-inch gaming laptop with NVIDIA GeForce RTX 4070 and Intel Core i9-14900HX.' },
  { name: 'HP Omen 17 (2024)', sku: 'OMEN-17-2024', part_number: '8B613AV', series: 'Omen', category: 'Gaming', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '17-inch high-performance gaming laptop with RTX 4080.' },
  { name: 'HP Omen 16 AMD (2024)', sku: 'OMEN-16-AMD-2024', part_number: '8C310AV', series: 'Omen', category: 'Gaming', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'AMD Ryzen 9 7945HX powered gaming laptop with RX 7700S.' },
  { name: 'HP Omen 16 (2025)', sku: 'OMEN-16-2025', part_number: '9D412AV', series: 'Omen', category: 'Gaming', generation_tier: null, release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'RTX 5070 Ti gaming laptop with Intel Core Ultra 9 285HX.' },
  { name: 'HP Omen Transcend 14 (2024)', sku: 'OMEN-TRX-14-2024', part_number: '8C201AV', series: 'Omen', category: 'Gaming', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Slim 14-inch gaming laptop with RTX 4070 and Intel Core i9.' },
  { name: 'HP Omen Transcend 16 (2025)', sku: 'OMEN-TRX-16-2025', part_number: '9E311AV', series: 'Omen', category: 'Gaming', generation_tier: null, release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Premium slim gaming laptop with RTX 5080 and OLED display.' },
  { name: 'HP Omen Desktop 45L (2024)', sku: 'OMEN-45L-2024', part_number: '8D711AA', series: 'Omen', category: 'Gaming Desktop', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Gaming tower with Intel Core i9-14900K and RTX 4090.' },
  { name: 'HP Omen Desktop 45L (2025)', sku: 'OMEN-45L-2025', part_number: '9E812AA', series: 'Omen', category: 'Gaming Desktop', generation_tier: null, release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Gaming tower with Intel Core i9-15900K and RTX 5090.' },
  { name: 'HP Omen 27s Monitor (2024)', sku: 'OMEN-27S-2024', part_number: '780M3AA', series: 'Omen', category: 'Monitor', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '27-inch QHD 240Hz OLED gaming monitor.' },
  { name: 'HP Omen 34c Monitor (2024)', sku: 'OMEN-34C-2024', part_number: '8DM99AA', series: 'Omen', category: 'Monitor', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '34-inch ultrawide curved QHD 165Hz gaming monitor.' },

  // ============ ZBOOK WORKSTATIONS ============
  { name: 'HP ZBook Firefly 14 G11 (2024)', sku: 'ZB-FIREFLY-14-G11', part_number: '8K5J2UC', series: 'ZBook', category: 'Mobile Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Lightweight mobile workstation with Intel Core Ultra 7 and NVIDIA RTX 500 Ada.' },
  { name: 'HP ZBook Firefly 16 G11 (2024)', sku: 'ZB-FIREFLY-16-G11', part_number: '8K5J3UC', series: 'ZBook', category: 'Mobile Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: '16-inch lightweight mobile workstation.' },
  { name: 'HP ZBook Power 15.6 G11 (2024)', sku: 'ZB-PWR-15-G11', part_number: '8T3M1UC', series: 'ZBook', category: 'Mobile Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Mid-range 15.6-inch mobile workstation with NVIDIA RTX 2000 Ada.' },
  { name: 'HP ZBook Studio 16 G11 (2024)', sku: 'ZB-STUDIO-16-G11', part_number: '8L4K1UC', series: 'ZBook', category: 'Mobile Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Premium mobile workstation with Intel Core Ultra 9 and NVIDIA RTX 3000 Ada.' },
  { name: 'HP ZBook Fury 16 G11 (2024)', sku: 'ZB-FURY-16-G11', part_number: '8T5N1UC', series: 'ZBook', category: 'Mobile Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'High-performance workstation with NVIDIA RTX 5000 Ada Generation.' },
  { name: 'HP ZBook Studio 16 G12 (2025)', sku: 'ZB-STUDIO-16-G12', part_number: '9G2M2UC', series: 'ZBook', category: 'Mobile Workstation', generation_tier: null, release_year: 2025, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Intel Core Ultra 9 285H with NVIDIA RTX A3000 Ada.' },
  { name: 'HP Z2 Mini G9 Workstation (2024)', sku: 'Z2-MINI-G9', part_number: '8C9T1UC', series: 'ZBook', category: 'Desktop Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Compact desktop workstation with Intel Core i9-14900.' },
  { name: 'HP Z4 G5 Tower Workstation (2024)', sku: 'Z4-G5-TOWER', part_number: '8J3K2UC', series: 'ZBook', category: 'Desktop Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Tower workstation with Intel Xeon W-2400 series.' },
  { name: 'HP Z8 Fury G5 (2024)', sku: 'Z8-FURY-G5', part_number: '9A4L1UC', series: 'ZBook', category: 'Desktop Workstation', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Flagship dual-CPU tower workstation with Intel Xeon W-3500.' },

  // ============ ELITEDESK / PRODESK (Commercial Desktops) ============
  { name: 'HP EliteDesk 805 G9 Mini (2024)', sku: 'ED-805-G9-MINI', part_number: '8N3K1UC', series: 'EliteDesk', category: 'Desktop', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Mini commercial desktop with AMD Ryzen 7 PRO 8700GE.' },
  { name: 'HP EliteDesk 800 G9 Mini (2024)', sku: 'ED-800-G9-MINI', part_number: '8M2J1UC', series: 'EliteDesk', category: 'Desktop', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: 'Mini commercial desktop with Intel Core Ultra 7 165H.' },
  { name: 'HP EliteDesk 800 G9 Tower (2024)', sku: 'ED-800-G9-TWR', part_number: '8M2J2UC', series: 'EliteDesk', category: 'Desktop', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Commercial tower with Intel Core i7-14700.' },
  { name: 'HP EliteDesk 800 G9 SFF (2024)', sku: 'ED-800-G9-SFF', part_number: '8M2J3UC', series: 'EliteDesk', category: 'Desktop', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Small form factor commercial desktop.' },
  { name: 'HP ProDesk 400 G9 Mini (2023)', sku: 'PD-400-G9-MINI', part_number: '7M1H1UC', series: 'ProDesk', category: 'Desktop', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Entry commercial mini PC with Intel Core i5-13500T.' },
  { name: 'HP ProDesk 400 G9 SFF (2023)', sku: 'PD-400-G9-SFF', part_number: '7M1H2UC', series: 'ProDesk', category: 'Desktop', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Entry commercial SFF desktop.' },

  // ============ ELITE STUDIO AIO (Commercial) ============
  { name: 'HP EliteStudio 840 G9 AIO (2024)', sku: 'ES-840-G9-AIO', part_number: '8P4K1UC', series: 'EliteStudio', category: 'All-in-One', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 1, description: '23.8-inch commercial all-in-one with Intel Core Ultra 7.' },
  { name: 'HP EliteOne 800 G9 AIO (2023)', sku: 'EO-800-G9-AIO', part_number: '7K3J1UC', series: 'EliteStudio', category: 'All-in-One', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: '27-inch commercial all-in-one with Intel Core i7-13700.' },

  // ============ LEGACY HP SPECTRE (Retired Brand) ============
  { name: 'HP Spectre x360 14 (2023)', sku: 'SPECTRE-X360-14-2023', part_number: '8J5H4UA', series: 'Spectre', category: '2-in-1', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Premium convertible 2-in-1 with Intel Core i7-1355U. Succeeded by OmniBook Ultra.' },
  { name: 'HP Spectre x360 16 (2023)', sku: 'SPECTRE-X360-16-2023', part_number: '8J5H5UA', series: 'Spectre', category: '2-in-1', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Large premium convertible 2-in-1. Final Spectre generation.' },
  { name: 'HP Spectre x360 13.5 (2022)', sku: 'SPECTRE-X360-135-2022', part_number: '7K8G2UA', series: 'Spectre', category: '2-in-1', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'OLED 2-in-1 with Intel Core i7-1255U.' },
  { name: 'HP Spectre x360 15 (2021)', sku: 'SPECTRE-X360-15-2021', part_number: '6K9F1UA', series: 'Spectre', category: '2-in-1', generation_tier: null, release_year: 2021, lifecycle_status: 'End of Support', is_ai_pc: 0, description: '15-inch premium 2-in-1 with Intel Core i7-1165G7.' },

  // ============ LEGACY HP ENVY (Retired Brand) ============
  { name: 'HP Envy 16 (2023)', sku: 'ENVY-16-2023', part_number: '8J4G3UA', series: 'Envy', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Upper-mid laptop with Intel Core i9-13900H. Succeeded by OmniBook 7.' },
  { name: 'HP Envy 14 (2023)', sku: 'ENVY-14-2023', part_number: '8J4G4UA', series: 'Envy', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Premium 14-inch laptop. Final Envy generation.' },
  { name: 'HP Envy x360 15 (2023)', sku: 'ENVY-X360-15-2023', part_number: '8K2H1UA', series: 'Envy', category: '2-in-1', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Mid-premium convertible with Intel Core i7-1355U.' },
  { name: 'HP Envy x360 13 AMD (2023)', sku: 'ENVY-X360-13-AMD-2023', part_number: '8K2H2UA', series: 'Envy', category: '2-in-1', generation_tier: null, release_year: 2023, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Compact AMD-powered convertible.' },
  { name: 'HP Envy Move AIO 24 (2023)', sku: 'ENVY-MOVE-AIO-24', part_number: '8J1G1UA', series: 'Envy', category: 'All-in-One', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Portable all-in-one with built-in battery.' },
  { name: 'HP Envy 17 (2022)', sku: 'ENVY-17-2022', part_number: '7K3F2UA', series: 'Envy', category: 'Laptop', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: '17-inch laptop with Intel Core i7-1255U.' },

  // ============ LEGACY HP PAVILION (Retired Brand) ============
  { name: 'HP Pavilion 15 (2023)', sku: 'PAV-15-2023', part_number: '8J3F1UA', series: 'Pavilion', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Mid-range laptop with Intel Core i5-1335U. Succeeded by OmniBook 5.' },
  { name: 'HP Pavilion 14 (2023)', sku: 'PAV-14-2023', part_number: '8J3F2UA', series: 'Pavilion', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: '14-inch mid-range laptop. Final Pavilion laptop generation.' },
  { name: 'HP Pavilion x360 14 (2023)', sku: 'PAV-X360-14-2023', part_number: '8K1G1UA', series: 'Pavilion', category: '2-in-1', generation_tier: null, release_year: 2023, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: '14-inch convertible, final Pavilion x360.' },
  { name: 'HP Pavilion 17 (2022)', sku: 'PAV-17-2022', part_number: '7K2F3UA', series: 'Pavilion', category: 'Laptop', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: '17-inch mid-range laptop.' },
  { name: 'HP Pavilion Desktop 600 (2022)', sku: 'PAV-DESK-600-2022', part_number: '7Q5G1AA', series: 'Pavilion', category: 'Desktop', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Consumer tower desktop with Intel Core i5-12400.' },
  { name: 'HP Pavilion AIO 27 (2022)', sku: 'PAV-AIO-27-2022', part_number: '7Q5G2AA', series: 'Pavilion', category: 'All-in-One', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: '27-inch mid-range all-in-one.' },

  // ============ LEGACY HP DRAGONFLY (Retired Brand) ============
  { name: 'HP Dragonfly G4 (2023)', sku: 'DRAGONFLY-G4', part_number: '8A9G1UC', series: 'Dragonfly', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Ultra-light commercial flagship. Succeeded by EliteBook Ultra.' },
  { name: 'HP Dragonfly Folio G3 (2022)', sku: 'DRAGONFLY-FOLIO-G3', part_number: '7K8F3UC', series: 'Dragonfly', category: '2-in-1', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Commercial convertible with integrated stylus. Final Folio generation.' },
  { name: 'HP Dragonfly G3 (2022)', sku: 'DRAGONFLY-G3', part_number: '7K8F2UC', series: 'Dragonfly', category: 'Laptop', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Ultra-light commercial laptop with Intel Core i7-1265U.' },

  // ============ LEGACY HP ELITEBOOK (Old Series) ============
  { name: 'HP EliteBook 840 G10 (2023)', sku: 'EB-840-G10', part_number: '8A2G1UC', series: 'EliteBook', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Commercial laptop with Intel Core i5/i7-1355U.' },
  { name: 'HP EliteBook 860 G10 (2023)', sku: 'EB-860-G10', part_number: '8A2G2UC', series: 'EliteBook', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: '16-inch commercial laptop.' },
  { name: 'HP EliteBook 640 G10 (2023)', sku: 'EB-640-G10', part_number: '8B1H1UC', series: 'EliteBook', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Mid-commercial 14-inch laptop.' },
  { name: 'HP EliteBook 840 G9 (2022)', sku: 'EB-840-G9', part_number: '7K7F1UC', series: 'EliteBook', category: 'Laptop', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Commercial 14-inch laptop with Intel Core i7-1255U.' },
  { name: 'HP EliteBook 850 G8 (2021)', sku: 'EB-850-G8', part_number: '5P6M9UC', series: 'EliteBook', category: 'Laptop', generation_tier: null, release_year: 2021, lifecycle_status: 'End of Support', is_ai_pc: 0, description: '15-inch commercial laptop with Intel Core i7-1165G7.' },
  { name: 'HP EliteBook x360 840 G10 (2023)', sku: 'EB-X360-840-G10', part_number: '8A3G1UC', series: 'EliteBook', category: '2-in-1', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Commercial 14-inch convertible.' },

  // ============ LEGACY HP PROBOOK (Old Series) ============
  { name: 'HP ProBook 450 G10 (2023)', sku: 'PB-450-G10', part_number: '8A1F1UC', series: 'ProBook', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Channel commercial 15-inch laptop.' },
  { name: 'HP ProBook 440 G10 (2023)', sku: 'PB-440-G10', part_number: '8A1F2UC', series: 'ProBook', category: 'Laptop', generation_tier: null, release_year: 2023, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: '14-inch channel commercial laptop.' },
  { name: 'HP ProBook 450 G9 (2022)', sku: 'PB-450-G9', part_number: '6S7C1UC', series: 'ProBook', category: 'Laptop', generation_tier: null, release_year: 2022, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Channel commercial 15-inch laptop with Intel Core i5-1235U.' },
  { name: 'HP ProBook 650 G8 (2021)', sku: 'PB-650-G8', part_number: '4K7L2UC', series: 'ProBook', category: 'Laptop', generation_tier: null, release_year: 2021, lifecycle_status: 'End of Support', is_ai_pc: 0, description: '15-inch channel commercial with Intel Core i5-1135G7.' },

  // ============ HP MONITORS ============
  { name: 'HP U28 4K HDR Monitor (2024)', sku: 'HP-U28-4K-2024', part_number: '6N4B4AA', series: 'Monitor', category: 'Monitor', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '28-inch 4K IPS monitor with USB-C 65W.' },
  { name: 'HP E27u G5 (2024)', sku: 'HP-E27U-G5', part_number: '6N4B3AA', series: 'Monitor', category: 'Monitor', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '27-inch QHD USB-C business monitor.' },
  { name: 'HP E24i G4 (2023)', sku: 'HP-E24I-G4', part_number: '9VG08AA', series: 'Monitor', category: 'Monitor', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: '24-inch WUXGA business monitor.' },
  { name: 'HP Z32k G3 4K USB-C Display (2023)', sku: 'HP-Z32K-G3', part_number: '780M3AA', series: 'Monitor', category: 'Monitor', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: '32-inch 4K professional display with USB-C.' },
  { name: 'HP Z27xs G3 DreamColor (2023)', sku: 'HP-Z27XS-G3', part_number: '780N4AA', series: 'Monitor', category: 'Monitor', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: '27-inch QHD DreamColor professional display with 10-bit color.' },

  // ============ HP PRINTERS ============
  { name: 'HP LaserJet Pro 4001dw (2023)', sku: 'HP-LJ-4001DW', part_number: '2Z601F', series: 'LaserJet', category: 'Printer', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Monochrome laser printer for small business.' },
  { name: 'HP Color LaserJet Pro 4201dw (2023)', sku: 'HP-CLJ-4201DW', part_number: '4RA89F', series: 'LaserJet', category: 'Printer', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Color laser printer for small business.' },
  { name: 'HP OfficeJet Pro 9125e (2023)', sku: 'HP-OJ-9125E', part_number: '5A0S3A', series: 'OfficeJet', category: 'Printer', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'All-in-one inkjet for home office.' },
  { name: 'HP LaserJet Enterprise M507dn (2021)', sku: 'HP-LJE-M507DN', part_number: '1PV87A', series: 'LaserJet', category: 'Printer', generation_tier: null, release_year: 2021, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'Enterprise mono laser printer.' },

  // ============ HP ACCESSORIES & PERIPHERALS ============
  { name: 'HP Thunderbolt Dock 280W G4 (2023)', sku: 'HP-TB-DOCK-280W-G4', part_number: '6B2Y0AA', series: 'Accessory', category: 'Dock', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Thunderbolt 4 dock with 280W power delivery.' },
  { name: 'HP USB-C G5 Essential Dock (2024)', sku: 'HP-USBC-G5-DOCK', part_number: '4K1H1AA', series: 'Accessory', category: 'Dock', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'USB-C dock with 100W PD and dual display.' },
  { name: 'HP USB-C Laptop Slim Power Bank 20000 (2024)', sku: 'HP-PB-20000', part_number: '4K1K1AA', series: 'Accessory', category: 'Accessory', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: '20000mAh USB-C power bank with 65W PD.' },

  // ============ OLDER OMNIBOOK (Legacy consumer) ============
  { name: 'HP OmniBook xe (1999)', sku: 'OB-XE-1999', part_number: 'F2107A', series: 'OmniBook', category: 'Laptop', generation_tier: null, release_year: 1999, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Legacy OmniBook xe series laptop.' },
  { name: 'HP OmniBook 6000 (2001)', sku: 'OB-6000-2001', part_number: 'F3805A', series: 'OmniBook', category: 'Laptop', generation_tier: null, release_year: 2001, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Business laptop with Intel Pentium III-M.' },
  { name: 'HP OmniBook 500 (2001)', sku: 'OB-500-2001', part_number: 'F3806A', series: 'OmniBook', category: 'Laptop', generation_tier: null, release_year: 2001, lifecycle_status: 'Discontinued', is_ai_pc: 0, description: 'Ultra-light OmniBook with Transmeta Crusoe.' },

  // ============ HP CHROMEBOOKS ============
  { name: 'HP Chromebook Plus 15a (2024)', sku: 'CB-PLUS-15A-2024', part_number: '8B2G1UA', series: 'Chromebook', category: 'Chromebook', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Google AI-powered Chromebook Plus with Intel Core i3-N305.' },
  { name: 'HP Chromebook x360 14 (2024)', sku: 'CB-X360-14-2024', part_number: '8B3H1UA', series: 'Chromebook', category: 'Chromebook', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Convertible Chromebook Plus with touch display.' },
  { name: 'HP Chromebook Enterprise x360 (2023)', sku: 'CB-ENT-X360-2023', part_number: '7J2F1UC', series: 'Chromebook', category: 'Chromebook', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Enterprise Chromebook with cloud management.' },

  // ============ HP THIN CLIENTS ============
  { name: 'HP t640 Thin Client (2022)', sku: 'HP-T640', part_number: '4N9Y5UA', series: 'Thin Client', category: 'Thin Client', generation_tier: null, release_year: 2022, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'AMD-powered thin client with HP ThinPro OS.' },
  { name: 'HP t740 Thin Client (2022)', sku: 'HP-T740', part_number: '5A0J8UA', series: 'Thin Client', category: 'Thin Client', generation_tier: null, release_year: 2022, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'High-performance AMD thin client.' },
  { name: 'HP t655 Thin Client (2024)', sku: 'HP-T655', part_number: '8N4K1UA', series: 'Thin Client', category: 'Thin Client', generation_tier: null, release_year: 2024, lifecycle_status: 'Active', is_ai_pc: 0, description: 'HP ThinPro thin client with AMD Ryzen R2314.' },

  // ============ HP RETAIL / POS ============
  { name: 'HP Engage Go 13.5 System (2023)', sku: 'HP-ENGAGE-GO-135', part_number: '6DL02UA', series: 'Retail', category: 'POS', generation_tier: null, release_year: 2023, lifecycle_status: 'Active', is_ai_pc: 0, description: 'Convertible retail tablet system for point of sale.' },
  { name: 'HP RP9 G1 Retail System 9015 (2021)', sku: 'HP-RP9-G1-9015', part_number: '3YS93UA', series: 'Retail', category: 'POS', generation_tier: null, release_year: 2021, lifecycle_status: 'End of Sale', is_ai_pc: 0, description: 'All-in-one retail system with touch screen.' },
];

let count = 0;
db.exec('BEGIN');
for (const p of products) {
  const result = insertProduct.run(p);
  if (result.changes > 0) count++;
}
db.exec('COMMIT');
console.log(`Inserted ${count} new products (${products.length} total processed)`);

// Now add specs for key products
const getProduct = (sku) => db.prepare('SELECT id FROM products WHERE sku = ?').get(sku);

const addSpecs = (sku, specs) => {
  const product = getProduct(sku);
  if (!product) return;
  const insert = db.prepare('INSERT OR REPLACE INTO product_specs (product_id, spec_key, spec_value) VALUES (?, ?, ?)');
  for (const [key, value] of Object.entries(specs)) {
    insert.run(product.id, key, value);
  }
};

const addFirmware = (sku, versions) => {
  const product = getProduct(sku);
  if (!product) return;
  for (const v of versions) {
    insertFirmware.run(product.id, v.version, v.date, v.notes);
  }
};

addSpecs('OB-ULTRA-14-2025', {
  'Processor': 'AMD Ryzen AI 9 HX 375',
  'Display': '14" 2.8K OLED 120Hz Touch',
  'RAM': '32GB LPDDR5X',
  'Storage': '1TB PCIe Gen4 NVMe',
  'Battery': '68Whr, up to 18hrs',
  'Weight': '3.09 lbs / 1.4 kg',
  'GPU': 'AMD Radeon 890M',
  'NPU': 'AMD XDNA 2 (50 TOPS)',
  'Connectivity': 'Wi-Fi 7, Bluetooth 5.4',
  'Ports': '2x USB4 Type-C, 2x USB-A 3.2, HDMI 2.1, SD card',
  'OS': 'Windows 11 Home',
  'Dimensions': '12.27" x 8.79" x 0.63"',
});

addSpecs('OB-X-14-2024', {
  'Processor': 'Snapdragon X Elite X1E-80-100',
  'Display': '14" WUXGA IPS 1920x1200 Touch',
  'RAM': '16GB LPDDR5X',
  'Storage': '512GB PCIe Gen4 NVMe',
  'Battery': '59Whr, up to 26hrs',
  'Weight': '2.88 lbs / 1.31 kg',
  'GPU': 'Qualcomm Adreno X1-85',
  'NPU': 'Qualcomm Hexagon (45 TOPS)',
  'Connectivity': 'Wi-Fi 7, Bluetooth 5.4',
  'Platform': 'Snapdragon X, Copilot+',
  'OS': 'Windows 11 Home',
  'Ports': '2x USB4 Type-C, 1x USB-A 3.2, HDMI 2.1, SD card',
});

addSpecs('EB-ULTRA-G1-14', {
  'Processor': 'Intel Core Ultra 7 165U',
  'Display': '14" WUXGA IPS 1920x1200 Anti-glare',
  'RAM': '32GB LPDDR5',
  'Storage': '1TB PCIe Gen4 NVMe',
  'Battery': '68Whr, up to 17hrs',
  'Weight': '2.65 lbs / 1.2 kg',
  'GPU': 'Intel Arc Graphics',
  'NPU': 'Intel AI Boost (34 TOPS)',
  'Connectivity': 'Wi-Fi 6E, Bluetooth 5.3, LTE optional',
  'Security': 'HP Wolf Security, TPM 2.0, Fingerprint, IR Camera',
  'OS': 'Windows 11 Pro',
  'Ports': '2x Thunderbolt 4, 2x USB-A 3.2, HDMI 2.0',
  'Certifications': 'MIL-STD-810H, EPEAT Gold, ENERGY STAR',
});

addSpecs('EB-840-G11', {
  'Processor': 'Intel Core Ultra 5 125U / Ultra 7 165H',
  'Display': '14" WUXGA IPS Touch optional',
  'RAM': 'Up to 64GB DDR5',
  'Storage': 'Up to 2TB PCIe Gen4',
  'Battery': '51Whr, up to 14hrs',
  'Weight': '3.35 lbs / 1.52 kg',
  'GPU': 'Intel Iris Xe / Arc optional',
  'Connectivity': 'Wi-Fi 6E, Bluetooth 5.3',
  'Security': 'HP Wolf Security, Sure Start, TPM 2.0',
  'OS': 'Windows 11 Pro',
  'Ports': '2x Thunderbolt 4, 2x USB-A 3.2, HDMI 2.0, RJ-45',
});

addSpecs('OMEN-16-2024', {
  'Processor': 'Intel Core i9-14900HX',
  'Display': '16" QHD 240Hz IPS',
  'RAM': '32GB DDR5 4800MHz',
  'Storage': '1TB PCIe Gen4 NVMe',
  'GPU': 'NVIDIA GeForce RTX 4070 8GB GDDR6',
  'Battery': '83Whr',
  'Weight': '5.38 lbs / 2.44 kg',
  'Cooling': 'HP Omen Tempest Cooling',
  'Connectivity': 'Wi-Fi 6E, Bluetooth 5.3',
  'Ports': '3x USB-A 3.2, 1x USB-C (DP), HDMI 2.1, RJ-45, SD card',
  'Display Sync': 'NVIDIA G-Sync',
  'OS': 'Windows 11 Home',
});

addSpecs('ZB-STUDIO-16-G11', {
  'Processor': 'Intel Core Ultra 9 185H',
  'Display': '16" UHD+ DreamColor OLED 120Hz Touch',
  'RAM': 'Up to 96GB DDR5',
  'Storage': 'Up to 4TB PCIe Gen4',
  'GPU': 'NVIDIA RTX 3000 Ada 12GB GDDR6',
  'Battery': '99.9Whr',
  'Weight': '4.39 lbs / 1.99 kg',
  'Connectivity': 'Wi-Fi 6E, Bluetooth 5.3',
  'Security': 'HP Wolf Security, Sure Start',
  'OS': 'Windows 11 Pro',
  'Certifications': 'PANTONE Validated, ISV Certified',
  'Ports': '2x Thunderbolt 4, 2x USB-A 3.2, HDMI 2.1, SD card, RJ-45',
});

addFirmware('EB-840-G11', [
  { version: '01.04.10', date: '2025-03-15', notes: 'Security updates, Spectre mitigations' },
  { version: '01.03.08', date: '2024-11-20', notes: 'Improved battery calibration' },
  { version: '01.02.05', date: '2024-07-10', notes: 'Initial release firmware' },
]);

addFirmware('OB-ULTRA-14-2025', [
  { version: '01.02.00', date: '2025-05-10', notes: 'NPU driver improvements for AI workloads' },
  { version: '01.01.05', date: '2025-03-01', notes: 'Bug fixes, battery optimization' },
]);

addFirmware('OB-X-14-2024', [
  { version: 'F.13', date: '2025-04-20', notes: 'Snapdragon platform stability update' },
  { version: 'F.11', date: '2025-01-15', notes: 'Copilot+ features support' },
  { version: 'F.09', date: '2024-09-10', notes: 'Initial release' },
]);

addFirmware('OMEN-16-2024', [
  { version: 'F.07', date: '2025-02-28', notes: 'GPU driver compatibility update' },
  { version: 'F.05', date: '2024-10-15', notes: 'Thermal management improvements' },
]);

// Set successor/predecessor relationships
const setRelationship = (predSku, succSku) => {
  const pred = getProduct(predSku);
  const succ = getProduct(succSku);
  if (!pred || !succ) return;
  db.prepare('UPDATE products SET successor_id = ? WHERE id = ?').run(succ.id, pred.id);
  db.prepare('UPDATE products SET predecessor_id = ? WHERE id = ?').run(pred.id, succ.id);
};

setRelationship('SPECTRE-X360-14-2023', 'OB-ULTRA-FLIP-14-2025');
setRelationship('ENVY-16-2023', 'OB7-16-2024');
setRelationship('PAV-15-2023', 'OB5-15-2024');
setRelationship('DRAGONFLY-G4', 'EB-ULTRA-G1-14');
setRelationship('EB-840-G10', 'EB-840-G11');
setRelationship('EB-840-G11', 'EB-840-G12');
setRelationship('EB-860-G10', 'EB-860-G11');
setRelationship('EB-860-G11', 'EB-860-G12');
setRelationship('PB-440-G10', 'PB-440-G11');
setRelationship('PB-440-G11', 'PB-440-G12');
setRelationship('OB-X-14-2024', 'OB-X-14-2025');
setRelationship('OB7-14-2024', 'OB7-14-2025');
setRelationship('ZB-STUDIO-16-G11', 'ZB-STUDIO-16-G12');

console.log('Database seeded successfully!');
console.log('Admin login: admin / hpnav2024');
