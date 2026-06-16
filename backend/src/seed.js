require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

console.log('Seeding HP Navigator database...');

// Wipe and reseed
db.exec('DELETE FROM firmware_versions');
db.exec('DELETE FROM product_specs');
db.exec('DELETE FROM products');
db.exec("DELETE FROM sqlite_sequence WHERE name IN ('products','product_specs','firmware_versions')");

// Admin user
db.prepare('INSERT OR IGNORE INTO admin_users (username, password_hash, must_change_password) VALUES (?, ?, 1)')
  .run('admin', bcrypt.hashSync('hpnav2024', 10));

const ins = db.prepare(`
  INSERT INTO products (name,sku,part_number,series,category,generation_tier,release_year,lifecycle_status,is_ai_pc,description,is_published)
  VALUES (@name,@sku,@part_number,@series,@category,@generation_tier,@release_year,@lifecycle_status,@is_ai_pc,@description,1)
`);

const insSpec = db.prepare('INSERT INTO product_specs (product_id,spec_key,spec_value) VALUES (?,?,?)');
const insFw   = db.prepare('INSERT INTO firmware_versions (product_id,version,release_date,notes) VALUES (?,?,?,?)');

// ─── PRODUCT LIST ──────────────────────────────────────────────────────────
const products = [

  // ═══════════════════════════════════════════════════════════════
  // OMNIBOOK ULTRA — Flagship consumer (was HP Spectre)
  // ═══════════════════════════════════════════════════════════════
  { sku:'OB-ULTRA-14-2024', name:'HP OmniBook Ultra 14 (2024)', part_number:'9C9F5UA', series:'OmniBook Ultra', category:'Laptop', generation_tier:'Ultra', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Flagship consumer laptop with Intel Core Ultra 7 258V (Lunar Lake). Direct successor to HP Spectre 14.' },
  { sku:'OB-ULTRA-FLIP-14-2024', name:'HP OmniBook Ultra Flip 14 (2024)', part_number:'A9SR3UA', series:'OmniBook Ultra', category:'2-in-1', generation_tier:'Ultra', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Flagship 360° convertible with Intel Core Ultra 7 256V, 2.8K OLED 120Hz. Direct successor to HP Spectre x360 14.' },
  { sku:'OB-ULTRA-14-2025', name:'HP OmniBook Ultra 14 (2025)', part_number:'A4NT6UA', series:'OmniBook Ultra', category:'Laptop', generation_tier:'Ultra', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'2025 refresh of OmniBook Ultra 14 with AMD Ryzen AI 9 HX 375 option. AI-optimised NPU 50 TOPS.' },
  { sku:'OB-ULTRA-FLIP-14-2025', name:'HP OmniBook Ultra Flip 14 (2025)', part_number:'A4NT7UA', series:'OmniBook Ultra', category:'2-in-1', generation_tier:'Ultra', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'2025 convertible flagship with Intel Core Ultra 7 256V or AMD Ryzen AI 9 HX 375. Copilot+ PC.' },

  // ═══════════════════════════════════════════════════════════════
  // OMNIBOOK X — Premium ARM/AI consumer (new in 2024)
  // ═══════════════════════════════════════════════════════════════
  { sku:'OB-X-14-SXE-2024', name:'HP OmniBook X 14 Snapdragon Elite (2024)', part_number:'8Y4D2UA', series:'OmniBook X', category:'Laptop', generation_tier:'X', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'First HP Copilot+ PC. Snapdragon X Elite X1E-78-100, 16GB LPDDR5x, 2.2K IPS touch, up to 26hr battery. Starting at $1,149.' },
  { sku:'OB-X-14-SXP-2024', name:'HP OmniBook X 14 Snapdragon Plus (2024)', part_number:'8Y4D3UA', series:'OmniBook X', category:'Laptop', generation_tier:'X', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Snapdragon X Plus X1P-42-100 (8-core), 16GB LPDDR5x, 2.2K IPS touch. Great everyday AI PC at lower entry cost.' },
  { sku:'OB-X-FLIP-14-2024', name:'HP OmniBook X Flip 14 (2024)', part_number:'8Y4E1UA', series:'OmniBook X', category:'2-in-1', generation_tier:'X', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Snapdragon X Elite convertible, 2K touch screen. Copilot+ 2-in-1 at premium tier below Ultra.' },
  { sku:'OB-X-14-2025', name:'HP OmniBook X 14 (2025)', part_number:'9A7C3UA', series:'OmniBook X', category:'Laptop', generation_tier:'X', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'Snapdragon X Elite Gen 2 refresh, improved NPU, Wi-Fi 7. Copilot+ PC.' },
  { sku:'OB-X-16-2025', name:'HP OmniBook X 16 (2025)', part_number:'9A7C4UA', series:'OmniBook X', category:'Laptop', generation_tier:'X', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'16-inch OmniBook X with Snapdragon X Elite, first large-screen ARM consumer HP laptop.' },

  // ═══════════════════════════════════════════════════════════════
  // OMNIBOOK 7 — Upper-mid consumer (was HP Envy 13/14/16)
  // ═══════════════════════════════════════════════════════════════
  { sku:'OB7-14-2024', name:'HP OmniBook 7 14 (2024)', part_number:'9E5K2UA', series:'OmniBook 7', category:'Laptop', generation_tier:'7', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Intel Core Ultra 5 125H upper-mid laptop. Successor to HP Envy 14. 3K OLED display option.' },
  { sku:'OB7-16-2024', name:'HP OmniBook 7 16 (2024)', part_number:'9E5K3UA', series:'OmniBook 7', category:'Laptop', generation_tier:'7', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'16-inch upper-mid laptop with Intel Core Ultra 7 155H. Successor to HP Envy 16.' },
  { sku:'OB7-14-2025', name:'HP OmniBook 7 14 (2025)', part_number:'9F2M1UA', series:'OmniBook 7', category:'Laptop', generation_tier:'7', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'2025 refresh with Intel Core Ultra 7 256V (Lunar Lake) or AMD Ryzen AI 7 option.' },
  { sku:'OB7-16-2025', name:'HP OmniBook 7 16 (2025)', part_number:'9F2M2UA', series:'OmniBook 7', category:'Laptop', generation_tier:'7', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'16-inch 2025 OmniBook 7 with Intel Core Ultra 9 256V, OLED optional.' },

  // ═══════════════════════════════════════════════════════════════
  // OMNIBOOK 5 — Mid consumer (was HP Pavilion)
  // ═══════════════════════════════════════════════════════════════
  { sku:'OB5-14-2024', name:'HP OmniBook 5 14 (2024)', part_number:'9A1P2UA', series:'OmniBook 5', category:'Laptop', generation_tier:'5', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Mid-range 14-inch consumer laptop. Direct successor to HP Pavilion 14. Intel Core 5 / Ryzen 5.' },
  { sku:'OB5-15-2024', name:'HP OmniBook 5 15 (2024)', part_number:'9A1P3UA', series:'OmniBook 5', category:'Laptop', generation_tier:'5', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'15.6-inch mid-range consumer laptop. Successor to HP Pavilion 15. 1080p IPS display.' },
  { sku:'OB5-16-2024', name:'HP OmniBook 5 16 (2024)', part_number:'9A1P4UA', series:'OmniBook 5', category:'Laptop', generation_tier:'5', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'16-inch OmniBook 5. Replaces the Pavilion 16. Entry level for large-screen consumers.' },
  { sku:'OB5-14-AMD-2025', name:'HP OmniBook 5 14 AMD (2025)', part_number:'9G3N1UA', series:'OmniBook 5', category:'Laptop', generation_tier:'5', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'AMD Ryzen AI 5 340 (45 TOPS NPU). OmniBook 5 first AI PC option for mid-range consumers.' },
  { sku:'OB5-15-AMD-2025', name:'HP OmniBook 5 15 AMD (2025)', part_number:'9G3N2UA', series:'OmniBook 5', category:'Laptop', generation_tier:'5', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'15-inch AMD Ryzen AI OmniBook 5 with neural processing for everyday AI tasks.' },

  // ═══════════════════════════════════════════════════════════════
  // OMNIBOOK 3 — Entry consumer
  // ═══════════════════════════════════════════════════════════════
  { sku:'OB3-14-2025', name:'HP OmniBook 3 14 (2025)', part_number:'9H1K2UA', series:'OmniBook 3', category:'Laptop', generation_tier:'3', release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry-level 14-inch consumer laptop. AMD Ryzen 5. Affordable everyday computing.' },
  { sku:'OB3-15-2025', name:'HP OmniBook 3 15 (2025)', part_number:'9H1K3UA', series:'OmniBook 3', category:'Laptop', generation_tier:'3', release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry-level 15.6-inch consumer laptop with AMD Ryzen 3/5. Budget consumer segment.' },

  // ═══════════════════════════════════════════════════════════════
  // OMNISTUDIO — Consumer all-in-ones (was HP Envy AIO)
  // ═══════════════════════════════════════════════════════════════
  { sku:'OS-X-27-2024', name:'HP OmniStudio X 27 (2024)', part_number:'9D3K1UA', series:'OmniStudio', category:'All-in-One', generation_tier:'X', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Premium 27-inch 4K OLED all-in-one. Successor to HP Envy Move AIO 27. Intel Core Ultra 7.' },
  { sku:'OS7-27-2025', name:'HP OmniStudio 7 27 (2025)', part_number:'9F4M1UA', series:'OmniStudio', category:'All-in-One', generation_tier:'7', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'Upper-mid 27-inch AI all-in-one. Intel Core Ultra 7 for home professionals.' },
  { sku:'OS5-24-2025', name:'HP OmniStudio 5 24 (2025)', part_number:'9F4M2UA', series:'OmniStudio', category:'All-in-One', generation_tier:'5', release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Mid-range 24-inch all-in-one for home and small office.' },

  // ═══════════════════════════════════════════════════════════════
  // ELITEBOOK ULTRA — Commercial flagship (was HP Dragonfly)
  // ═══════════════════════════════════════════════════════════════
  { sku:'EB-ULTRA-G1I-14-2024', name:'HP EliteBook Ultra G1i 14 (2024)', part_number:'9C3M1UC', series:'EliteBook Ultra', category:'Laptop', generation_tier:'Ultra', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Commercial flagship with Intel Core Ultra 7 165U (Meteor Lake). Successor to HP Dragonfly G4. 2.4 lbs, 12mm thin.' },
  { sku:'EB-ULTRA-G1Q-14-2024', name:'HP EliteBook Ultra G1q 14 (2024)', part_number:'9C3M2UC', series:'EliteBook Ultra', category:'Laptop', generation_tier:'Ultra', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Snapdragon X Elite X1E-78-100 commercial flagship. 2.2K touch display. HP Wolf Security, 45 TOPS NPU.' },
  { sku:'EB-ULTRA-G1I-14-2025', name:'HP EliteBook Ultra G1i 14 (2025)', part_number:'9F1K2UC', series:'EliteBook Ultra', category:'Laptop', generation_tier:'Ultra', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'Intel Core Ultra 7 256V (Lunar Lake). 2.8K OLED 120Hz, 64Wh, 1.1kg/2.3lbs. Starts at $2,019.' },

  // ═══════════════════════════════════════════════════════════════
  // ELITEBOOK X — Premium commercial (13/14")
  // ═══════════════════════════════════════════════════════════════
  { sku:'EB-X-G1I-13-2024', name:'HP EliteBook X G1i 13 (2024)', part_number:'8L3K1UC', series:'EliteBook X', category:'Laptop', generation_tier:'X', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Premium thin commercial 13-inch with Intel Core Ultra 5 125U. Compact business powerhouse.' },
  { sku:'EB-X360-G1I-13-2024', name:'HP EliteBook X 360 G1i 13 (2024)', part_number:'8L3K2UC', series:'EliteBook X', category:'2-in-1', generation_tier:'X', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Commercial 360° convertible 13-inch with Intel Core Ultra 5. MIL-STD-810H certified.' },
  { sku:'EB-X-G1I-14-2025', name:'HP EliteBook X G1i 14 (2025)', part_number:'9G2M1UC', series:'EliteBook X', category:'Laptop', generation_tier:'X', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'Premium commercial 14-inch AI laptop with Intel Core Ultra 7 256V. HP Wolf Security Pro.' },

  // ═══════════════════════════════════════════════════════════════
  // ELITEBOOK 8 — Upper-mid commercial (was EliteBook 830/840/860)
  // ═══════════════════════════════════════════════════════════════
  { sku:'EB-830-G11', name:'HP EliteBook 830 G11 (2024)', part_number:'8L2J3UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Compact 13-inch commercial with Intel Core Ultra 5 125U. Weighs 1.22kg.' },
  { sku:'EB-840-G11', name:'HP EliteBook 840 G11 (2024)', part_number:'8L2J1UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'14-inch commercial laptop. Intel Core Ultra 5 135U / Ultra 7 165U. 1920x1200 IPS. 2x Thunderbolt 4.' },
  { sku:'EB-845-G11', name:'HP EliteBook 845 G11 (2024)', part_number:'8M3K2UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'AMD Ryzen 7 Pro 8840U commercial 14-inch. Alternative CPU platform to 840 G11.' },
  { sku:'EB-860-G11', name:'HP EliteBook 860 G11 (2024)', part_number:'8L2J2UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'16-inch commercial laptop with Intel Core Ultra 7 165H. Large screen productivity.' },
  { sku:'EB-865-G11', name:'HP EliteBook 865 G11 (2024)', part_number:'8M3K3UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'AMD Ryzen 7 Pro 8840HS 16-inch commercial laptop. High-performance AMD platform.' },
  { sku:'EB-840-G12', name:'HP EliteBook 840 14 G12 (2025)', part_number:'9G1L1UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'2025 commercial 14-inch with Intel Core Ultra 5/7 Series 2. Enhanced AI NPU 48 TOPS.' },
  { sku:'EB-860-G12', name:'HP EliteBook 860 16 G12 (2025)', part_number:'9G1L2UC', series:'EliteBook 8', category:'Laptop', generation_tier:'8', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'2025 commercial 16-inch flagship with Intel Core Ultra 9 185H. 5G option available.' },

  // ═══════════════════════════════════════════════════════════════
  // ELITEBOOK 6 — Mid commercial (was EliteBook 630/640/660)
  // ═══════════════════════════════════════════════════════════════
  { sku:'EB-630-G11', name:'HP EliteBook 630 G11 (2024)', part_number:'8L1H3UC', series:'EliteBook 6', category:'Laptop', generation_tier:'6', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Compact 13-inch mid-commercial. Intel Core Ultra 5 125U. MIL-STD-810H. Field-ready.' },
  { sku:'EB-640-G11', name:'HP EliteBook 640 G11 (2024)', part_number:'8L1H1UC', series:'EliteBook 6', category:'Laptop', generation_tier:'6', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'14-inch mid-commercial with Intel Core Ultra 5 125U. Reliable everyday business laptop.' },
  { sku:'EB-645-G11', name:'HP EliteBook 645 G11 (2024)', part_number:'8M1H1UC', series:'EliteBook 6', category:'Laptop', generation_tier:'6', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'AMD Ryzen 5 7535U 14-inch mid-commercial. AMD platform for budget-conscious business.' },
  { sku:'EB-660-G11', name:'HP EliteBook 660 G11 (2024)', part_number:'8L1H2UC', series:'EliteBook 6', category:'Laptop', generation_tier:'6', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'16-inch mid-commercial laptop for employees needing a larger screen.' },
  { sku:'EB-640-G12', name:'HP EliteBook 640 14 G12 (2025)', part_number:'9F3K1UC', series:'EliteBook 6', category:'Laptop', generation_tier:'6', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'2025 mid-commercial 14-inch with Intel Core Ultra 5 226U. First AI PC in EliteBook 6 line.' },

  // ═══════════════════════════════════════════════════════════════
  // PROBOOK 4 — Channel commercial
  // ═══════════════════════════════════════════════════════════════
  { sku:'PB-440-G11', name:'HP ProBook 440 G11 (2024)', part_number:'8A4G1UC', series:'ProBook 4', category:'Laptop', generation_tier:'4', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Intel Core Ultra 5 125U channel commercial 14-inch. MIL-STD-810H, affordable price point.' },
  { sku:'PB-445-G11', name:'HP ProBook 445 G11 (2024)', part_number:'8B3H2UC', series:'ProBook 4', category:'Laptop', generation_tier:'4', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'AMD Ryzen 7 7735U channel commercial 14-inch. WQXGA display option. Good AMD value.' },
  { sku:'PB-460-G11', name:'HP ProBook 460 G11 (2024)', part_number:'8A4G2UC', series:'ProBook 4', category:'Laptop', generation_tier:'4', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'16-inch Intel channel commercial laptop with Core Ultra 5 125U. MIL-STD-810H.' },
  { sku:'PB-465-G11', name:'HP ProBook 465 G11 (2024)', part_number:'8B3H3UC', series:'ProBook 4', category:'Laptop', generation_tier:'4', release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'AMD Ryzen 7 7735U 16-inch channel laptop. Large screen for AMD business users.' },
  { sku:'PB-440-G12', name:'HP ProBook 440 G12 (2025)', part_number:'9C2J2UC', series:'ProBook 4', category:'Laptop', generation_tier:'4', release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'2025 channel commercial 14-inch Intel. Updated to Core 5 / Core 7 200U series.' },
  { sku:'PB-445-G12', name:'HP ProBook 445 G12 (2025)', part_number:'9C2J1UC', series:'ProBook 4', category:'Laptop', generation_tier:'4', release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'AMD Ryzen AI 5 365 (45 TOPS). First AI PC in ProBook channel line. 2025.' },

  // ═══════════════════════════════════════════════════════════════
  // PROBOOK 2 — Entry commercial
  // ═══════════════════════════════════════════════════════════════
  { sku:'PB-240-G10', name:'HP ProBook 240 G10 (2023)', part_number:'7L749PA', series:'ProBook 2', category:'Laptop', generation_tier:'2', release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry 14-inch commercial laptop with Intel Core i5-1334U. Thin and lightweight.' },
  { sku:'PB-245-G10', name:'HP ProBook 245 G10 (2023)', part_number:'7L750PA', series:'ProBook 2', category:'Laptop', generation_tier:'2', release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry AMD Ryzen 5 7520U 14-inch commercial laptop. Economical business choice.' },
  { sku:'PB-240-G11', name:'HP ProBook 240 G11 (2025)', part_number:'9B1H1UC', series:'ProBook 2', category:'Laptop', generation_tier:'2', release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry 14-inch commercial 2025 refresh. Intel Core 5 120U, updated chassis.' },

  // ═══════════════════════════════════════════════════════════════
  // OMEN — Gaming (unchanged by rebrand)
  // ═══════════════════════════════════════════════════════════════
  { sku:'OMEN-16-2024-RTX4070', name:'HP Omen 16 (2024) RTX 4070', part_number:'8B612AV', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'16-inch gaming laptop, Intel Core i9-14900HX, NVIDIA RTX 4070 Laptop 8GB, 16" QHD 240Hz IPS.' },
  { sku:'OMEN-16-2024-RTX4060', name:'HP Omen 16 (2024) RTX 4060', part_number:'8B611AV', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry Omen 16, Intel Core i7-14700HX, NVIDIA RTX 4060 Laptop 8GB, 16" FHD 165Hz IPS.' },
  { sku:'OMEN-17-2024', name:'HP Omen 17 (2024)', part_number:'8B613AV', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'17-inch high-performance gaming, Intel Core i9-14900HX, RTX 4080 Laptop 12GB, 2560x1600 165Hz.' },
  { sku:'OMEN-TRX-14-2024', name:'HP Omen Transcend 14 (2024)', part_number:'8C201AV', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Premium slim 14-inch gaming laptop, Intel Core Ultra 9 185H, RTX 4070 Laptop, OLED 120Hz 2.8K.' },
  { sku:'OMEN-MAX-16-RTX5080-2025', name:'HP Omen Max 16 (2025) RTX 5080', part_number:'B69J2UA', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Flagship 2025 gaming laptop. Intel Core Ultra 9 275HX (Arrow Lake), RTX 5080 16GB GDDR7, 16" 240Hz (OLED option).' },
  { sku:'OMEN-MAX-16-RTX5070TI-2025', name:'HP Omen Max 16 (2025) RTX 5070 Ti', part_number:'B69J3UA', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Omen Max 16 with Intel Core Ultra 9 275HX, RTX 5070 Ti 12GB GDDR7, 16" QHD 240Hz.' },
  { sku:'OMEN-TRX-14-2025', name:'HP Omen Transcend 14 (2025)', part_number:'9E311AV', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'Slim gaming 14-inch, Intel Core Ultra 9 285H, RTX 5070 Laptop 8GB GDDR7, 14" 2.8K OLED 120Hz.' },
  { sku:'OMEN-16-2025-RTX5070', name:'HP Omen 16 (2025) RTX 5070', part_number:'9D412AV', series:'Omen', category:'Gaming Laptop', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'2025 Omen 16, Intel Core Ultra 9 275HX, RTX 5070 Laptop 8GB GDDR7, QHD 240Hz. Successor to Omen 16 2024.' },
  { sku:'OMEN-45L-DT-2024', name:'HP Omen 45L Desktop (2024)', part_number:'8D711AA', series:'Omen', category:'Gaming Desktop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Gaming tower with Intel Core i9-14900K, NVIDIA RTX 4090 option. Liquid cooled case.' },
  { sku:'OMEN-45L-DT-2025', name:'HP Omen 45L Desktop (2025)', part_number:'9E812AA', series:'Omen', category:'Gaming Desktop', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'2025 gaming tower with Intel Core i9-15900K, RTX 5090 option.' },
  { sku:'OMEN-27S-OLED-2024', name:'HP Omen 27s OLED Monitor (2024)', part_number:'780M3AA', series:'Omen', category:'Monitor', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'27-inch QHD OLED 240Hz gaming monitor. 0.03ms response time. G-Sync Compatible.' },
  { sku:'OMEN-34C-2024', name:'HP Omen 34c Curved Monitor (2024)', part_number:'8DM99AA', series:'Omen', category:'Monitor', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'34-inch ultrawide curved 3440x1440 165Hz VA gaming monitor. FreeSync Premium Pro.' },

  // ═══════════════════════════════════════════════════════════════
  // ZBOOK — Mobile Workstations (unchanged brand)
  // ═══════════════════════════════════════════════════════════════
  { sku:'ZB-FIREFLY-14-G11', name:'HP ZBook Firefly 14 G11 (2024)', part_number:'8K5J2UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Lightweight 14-inch mobile workstation, Intel Core Ultra 7 165H, NVIDIA RTX 500 Ada 4GB, 1.37kg.' },
  { sku:'ZB-FIREFLY-16-G11', name:'HP ZBook Firefly 16 G11 (2024)', part_number:'8K5J3UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'16-inch lightweight workstation, Intel Core Ultra 7 165H, NVIDIA RTX 500 Ada. IPS DreamColor option.' },
  { sku:'ZB-POWER-15-G11', name:'HP ZBook Power 15.6 G11 (2024)', part_number:'8T3M1UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Mid-range 15.6-inch workstation with Intel Core Ultra 7 165H and NVIDIA RTX 2000 Ada 8GB.' },
  { sku:'ZB-STUDIO-16-G11', name:'HP ZBook Studio 16 G11 (2024)', part_number:'8L4K1UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Slim premium workstation, Intel Core Ultra 9 185H, NVIDIA RTX 3000 Ada 8GB, 4K OLED 120Hz option.' },
  { sku:'ZB-FURY-16-G11', name:'HP ZBook Fury 16 G11 (2024)', part_number:'8T5N1UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'High-performance 16-inch workstation, Intel Xeon W7-2595X option, NVIDIA RTX 5000 Ada 16GB.' },
  { sku:'ZB-FURY-16-G1I-2025', name:'HP ZBook Fury 16 G1i (2025)', part_number:'9H4N1UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:0,
    description:'2025 flagship mobile workstation. Intel Core Ultra 9, NVIDIA RTX 5000 Ada or higher. ISV certified.' },
  { sku:'ZB-STUDIO-16-G12', name:'HP ZBook Studio 16 G12 (2025)', part_number:'9G2M2UC', series:'ZBook', category:'Mobile Workstation', generation_tier:null, release_year:2025, lifecycle_status:'Active', is_ai_pc:1,
    description:'Slim 2025 workstation with Intel Core Ultra 9 285H, NVIDIA RTX 3000 Ada. PANTONE validated display.' },
  { sku:'Z2-MINI-G9', name:'HP Z2 Mini G9 Workstation (2024)', part_number:'8C9T1UC', series:'ZBook', category:'Desktop Workstation', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Compact desktop workstation, Intel Core i9-14900 or Xeon W3-2425, NVIDIA T1000 option.' },
  { sku:'Z4-G5-TOWER', name:'HP Z4 G5 Tower Workstation (2023)', part_number:'8J3K2UC', series:'ZBook', category:'Desktop Workstation', generation_tier:null, release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'Expandable tower workstation, Intel Xeon W-2400 series, up to NVIDIA RTX 4000 Ada.' },
  { sku:'Z6-G5-TOWER', name:'HP Z6 G5 Tower Workstation (2023)', part_number:'8J4K3UC', series:'ZBook', category:'Desktop Workstation', generation_tier:null, release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'Dual CPU tower workstation, Intel Xeon W-3400 series, up to NVIDIA RTX 6000 Ada.' },
  { sku:'Z8-FURY-G5', name:'HP Z8 Fury G5 Workstation (2023)', part_number:'9A4L1UC', series:'ZBook', category:'Desktop Workstation', generation_tier:null, release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'Flagship dual-Xeon tower, Intel Xeon W-3500 series. Up to 4 professional GPUs.' },

  // ═══════════════════════════════════════════════════════════════
  // ELITEDESK & ELITESTUDIO — Commercial desktops
  // ═══════════════════════════════════════════════════════════════
  { sku:'ED-800-G9-MINI', name:'HP EliteDesk 800 G9 Mini (2024)', part_number:'8M2J1UC', series:'EliteDesk', category:'Desktop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Mini commercial desktop with Intel Core Ultra 7 165H. Compact yet powerful.' },
  { sku:'ED-800-G9-TWR', name:'HP EliteDesk 800 G9 Tower (2024)', part_number:'8M2J2UC', series:'EliteDesk', category:'Desktop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Commercial tower desktop with Intel Core i7-14700. Expandable SFF to MT.' },
  { sku:'ED-805-G9-MINI', name:'HP EliteDesk 805 G9 Mini (2024)', part_number:'8N3K1UC', series:'EliteDesk', category:'Desktop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'AMD Ryzen 7 PRO 8700GE mini commercial desktop. AI PC class performance in palm-sized form.' },
  { sku:'ES-840-G9-AIO', name:'HP EliteStudio 840 G9 AIO (2024)', part_number:'8P4K1UC', series:'EliteStudio', category:'All-in-One', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:1,
    description:'Commercial 23.8-inch all-in-one, Intel Core Ultra 7, privacy camera, HP Wolf Security.' },
  { sku:'PD-400-G9-MINI', name:'HP ProDesk 400 G9 Mini (2024)', part_number:'7M1H1UC', series:'ProDesk', category:'Desktop', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Entry commercial mini desktop, Intel Core i5-13500T. Quiet, low-power office PC.' },

  // ═══════════════════════════════════════════════════════════════
  // MONITORS
  // ═══════════════════════════════════════════════════════════════
  { sku:'HP-U28-4K-2024', name:'HP U28 4K HDR Monitor (2024)', part_number:'6N4B4AA', series:'Monitor', category:'Monitor', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'28-inch 4K IPS 60Hz monitor. USB-C 65W power delivery. 350 nits, 99% sRGB.' },
  { sku:'HP-E27U-G5-2024', name:'HP E27u G5 27" Monitor (2024)', part_number:'6N4B3AA', series:'Monitor', category:'Monitor', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'27-inch QHD USB-C business monitor. 4ms response, 60Hz, WQHD 2560x1440.' },
  { sku:'HP-Z27XS-G3', name:'HP Z27xs G3 DreamColor (2023)', part_number:'780N4AA', series:'Monitor', category:'Monitor', generation_tier:null, release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'27-inch QHD 10-bit DreamColor display. ISV certified, 1000:1 contrast, USB-C 96W.' },
  { sku:'HP-Z32K-G3', name:'HP Z32k G3 4K Display (2023)', part_number:'780M4AA', series:'Monitor', category:'Monitor', generation_tier:null, release_year:2023, lifecycle_status:'Active', is_ai_pc:0,
    description:'32-inch 4K USB-C professional display. 60Hz IPS, 350 nits, USB-C 94W, KVM.' },

  // ═══════════════════════════════════════════════════════════════
  // CHROMEBOOKS
  // ═══════════════════════════════════════════════════════════════
  { sku:'CB-PLUS-15A-2024', name:'HP Chromebook Plus 15a (2024)', part_number:'8B2G1UA', series:'Chromebook', category:'Chromebook', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'Google AI Chromebook Plus. Intel Core i3-N305, 15.6" FHD IPS. Google Meet integration.' },
  { sku:'CB-PLUS-X360-14-2024', name:'HP Chromebook Plus x360 14 (2024)', part_number:'8B3H1UA', series:'Chromebook', category:'Chromebook', generation_tier:null, release_year:2024, lifecycle_status:'Active', is_ai_pc:0,
    description:'14-inch Chromebook Plus convertible. Intel Core i3-N305, touch display, stylus support.' },

  // ═══════════════════════════════════════════════════════════════
  // LEGACY — HP Spectre (2022-2024, now retired brand)
  // ═══════════════════════════════════════════════════════════════
  { sku:'SPECTRE-X360-14-2024', name:'HP Spectre x360 14 (2024)', part_number:'8J6H4UA', series:'Spectre', category:'2-in-1', generation_tier:null, release_year:2024, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'Final Spectre x360 14 before rebrand to OmniBook Ultra Flip. Intel Core Ultra 7 155H, 2.8K OLED.' },
  { sku:'SPECTRE-X360-14-2023', name:'HP Spectre x360 14 (2023)', part_number:'8J5H4UA', series:'Spectre', category:'2-in-1', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Premium 2-in-1 with Intel Core i7-1355U. OLED optional, 13.5" 3:2 display.' },
  { sku:'SPECTRE-X360-16-2023', name:'HP Spectre x360 16 (2023)', part_number:'8J5H5UA', series:'Spectre', category:'2-in-1', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Large 16-inch premium convertible. Intel Core i7-1355U, 3K OLED touch. Last large Spectre.' },
  { sku:'SPECTRE-14-2022', name:'HP Spectre x360 13.5 (2022)', part_number:'7K8G2UA', series:'Spectre', category:'2-in-1', generation_tier:null, release_year:2022, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Premium convertible with Intel Core i7-1255U, 3:2 2560x1700 OLED optional.' },

  // ═══════════════════════════════════════════════════════════════
  // LEGACY — HP Envy (2022-2023, now retired brand)
  // ═══════════════════════════════════════════════════════════════
  { sku:'ENVY-14-2023', name:'HP Envy 14 (2023)', part_number:'8J4G4UA', series:'Envy', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Final HP Envy 14-inch. Intel Core i7-1355U, 14" 2.8K OLED. Succeeded by OmniBook 7 14.' },
  { sku:'ENVY-16-2023', name:'HP Envy 16 (2023)', part_number:'8J4G3UA', series:'Envy', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Final HP Envy 16. Intel Core i9-13900H, 16" 3K OLED. Succeeded by OmniBook 7 16.' },
  { sku:'ENVY-X360-15-2023', name:'HP Envy x360 15 (2023)', part_number:'8K2H1UA', series:'Envy', category:'2-in-1', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Mid-premium 15-inch 2-in-1, Intel Core i7-1355U. Final Envy x360 generation.' },
  { sku:'ENVY-X360-13-AMD-2023', name:'HP Envy x360 13 AMD (2023)', part_number:'8K2H2UA', series:'Envy', category:'2-in-1', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Compact AMD Ryzen 7 7730U Envy convertible. Last AMD Envy before OmniBook X.' },
  { sku:'ENVY-MOVE-AIO-24-2023', name:'HP Envy Move AIO 24 (2023)', part_number:'8J1G1UA', series:'Envy', category:'All-in-One', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'Portable all-in-one with built-in battery. Intel Core i5-13500H. Unique mobile AIO.' },

  // ═══════════════════════════════════════════════════════════════
  // LEGACY — HP Pavilion (2022-2023, now retired for laptops)
  // ═══════════════════════════════════════════════════════════════
  { sku:'PAV-14-2023', name:'HP Pavilion 14 (2023)', part_number:'8J3F2UA', series:'Pavilion', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Final HP Pavilion 14. Intel Core i5-1335U. Succeeded by OmniBook 5 14.' },
  { sku:'PAV-15-2023', name:'HP Pavilion 15 (2023)', part_number:'8J3F1UA', series:'Pavilion', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Final HP Pavilion 15. Intel Core i5-1335U. Succeeded by OmniBook 5 15.' },
  { sku:'PAV-X360-14-2023', name:'HP Pavilion x360 14 (2023)', part_number:'8K1G1UA', series:'Pavilion', category:'2-in-1', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Final Pavilion 360 convertible. Succeeded by OmniBook 5 / OmniBook X.' },
  { sku:'PAV-PLUS-14-2023', name:'HP Pavilion Plus 14 (2023)', part_number:'8H2F1UA', series:'Pavilion', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Mid-premium Pavilion Plus with Intel Core i7-1355U, 2.5K display. Bridged Envy/Pavilion gap.' },
  { sku:'PAV-PLUS-16-2023', name:'HP Pavilion Plus 16 (2023)', part_number:'8H2F2UA', series:'Pavilion', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'16-inch Pavilion Plus with Intel Core i7. Final Plus model before OmniBook 7.' },

  // ═══════════════════════════════════════════════════════════════
  // LEGACY — HP Dragonfly (2021-2023, succeeded by EliteBook Ultra)
  // ═══════════════════════════════════════════════════════════════
  { sku:'DRAGONFLY-G4-2023', name:'HP Dragonfly G4 (2023)', part_number:'8A9G1UC', series:'Dragonfly', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'Final HP Dragonfly. Intel Core i7-1365U. Ultra-light 0.99kg commercial. Succeeded by EliteBook Ultra G1i.' },
  { sku:'DRAGONFLY-FOLIO-G3-2022', name:'HP Dragonfly Folio G3 (2022)', part_number:'7K8F3UC', series:'Dragonfly', category:'2-in-1', generation_tier:null, release_year:2022, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Commercial folio-style convertible with integrated stylus, Intel Core i7-1265U.' },
  { sku:'DRAGONFLY-G3-2022', name:'HP Dragonfly G3 (2022)', part_number:'7K8F2UC', series:'Dragonfly', category:'Laptop', generation_tier:null, release_year:2022, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Ultra-light commercial laptop with Intel Core i7-1265U. Sub-1kg powerhouse.' },

  // ═══════════════════════════════════════════════════════════════
  // LEGACY — HP EliteBook (pre-rebrand naming, pre-G11)
  // ═══════════════════════════════════════════════════════════════
  { sku:'EB-840-G10-2023', name:'HP EliteBook 840 G10 (2023)', part_number:'8A2G1UC', series:'EliteBook', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'Commercial 14-inch, Intel Core i5-1335U / i7-1355U. Superseded by EliteBook 840 G11.' },
  { sku:'EB-860-G10-2023', name:'HP EliteBook 860 G10 (2023)', part_number:'8A2G2UC', series:'EliteBook', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'16-inch commercial, Intel Core i5/i7-1335U. Superseded by EliteBook 860 G11.' },
  { sku:'EB-640-G10-2023', name:'HP EliteBook 640 G10 (2023)', part_number:'8B1H1UC', series:'EliteBook', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'Mid 14-inch commercial, Intel Core i5/i7-1335U. Superseded by EliteBook 640 G11.' },
  { sku:'EB-840-G9-2022', name:'HP EliteBook 840 G9 (2022)', part_number:'7K7F1UC', series:'EliteBook', category:'Laptop', generation_tier:null, release_year:2022, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'Commercial 14-inch with Intel Core i7-1255U. Last gen before Alder Lake transition.' },
  { sku:'EB-850-G8-2021', name:'HP EliteBook 850 G8 (2021)', part_number:'5P6M9UC', series:'EliteBook', category:'Laptop', generation_tier:null, release_year:2021, lifecycle_status:'End of Support', is_ai_pc:0,
    description:'15.6-inch commercial, Intel Core i7-1165G7 (Tiger Lake). End of support era.' },

  // ═══════════════════════════════════════════════════════════════
  // LEGACY — HP ProBook (pre-G11 naming)
  // ═══════════════════════════════════════════════════════════════
  { sku:'PB-450-G10-2023', name:'HP ProBook 450 G10 (2023)', part_number:'8A1F1UC', series:'ProBook', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'Channel 15-inch commercial, Intel Core i5-1335U. Superseded by OmniBook 5 / ProBook 4 line.' },
  { sku:'PB-440-G10-2023', name:'HP ProBook 440 G10 (2023)', part_number:'8A1F2UC', series:'ProBook', category:'Laptop', generation_tier:null, release_year:2023, lifecycle_status:'End of Sale', is_ai_pc:0,
    description:'14-inch channel commercial, Intel Core i5-1335U. Superseded by ProBook 440 G11.' },
  { sku:'PB-450-G9-2022', name:'HP ProBook 450 G9 (2022)', part_number:'6S7C1UC', series:'ProBook', category:'Laptop', generation_tier:null, release_year:2022, lifecycle_status:'Discontinued', is_ai_pc:0,
    description:'15-inch channel, Intel Core i5-1235U. Alder Lake era ProBook.' },
];

// ─── INSERT ALL PRODUCTS ───────────────────────────────────────────────────
db.exec('BEGIN');
const idMap = {}; // sku → rowid
for (const p of products) {
  const r = ins.run(p);
  idMap[p.sku] = r.lastInsertRowid;
}
db.exec('COMMIT');
console.log(`Inserted ${products.length} products`);

// ─── SPECS ─────────────────────────────────────────────────────────────────
const specs = {
  'OB-ULTRA-FLIP-14-2024': {
    'Processor':'Intel Core Ultra 7 256V (Lunar Lake, 8 cores)',
    'NPU':'Intel AI Boost — 47 TOPS',
    'Display':'14" 2880×1800 OLED 120Hz Touch, 400 nits',
    'RAM':'16GB LPDDR5x-8533',
    'Storage':'1TB PCIe Gen4 NVMe',
    'Battery':'64Wh, up to 15hrs video playback',
    'Weight':'1.42 kg / 3.14 lbs',
    'GPU':'Intel Arc 140V Graphics',
    'Connectivity':'Wi-Fi 7 (802.11be), Bluetooth 5.4',
    'Ports':'2× Thunderbolt 4, 1× USB-A 3.2, HDMI 2.0, SD card',
    'Security':'HP Wolf Security, fingerprint reader, IR camera',
    'OS':'Windows 11 Home / Pro',
    'Color':'Atmospheric Blue or Eclipse Gray',
    'Retail Price':'From $1,449',
    'Form Factor':'360° convertible, Active Pen included',
  },
  'OB-X-14-SXE-2024': {
    'Processor':'Qualcomm Snapdragon X Elite X1E-78-100 (12 cores, 3.4 GHz)',
    'NPU':'Qualcomm Hexagon NPU — 45 TOPS',
    'Display':'14" 2240×1400 IPS Touch 60Hz, 300 nits',
    'RAM':'16GB LPDDR5x on-chip',
    'Storage':'512GB / 1TB PCIe Gen3 NVMe',
    'Battery':'59Wh, up to 26hrs video',
    'Weight':'1.34 kg / 2.96 lbs',
    'GPU':'Qualcomm Adreno X1-85 iGPU',
    'Connectivity':'Wi-Fi 7, Bluetooth 5.4',
    'Ports':'2× USB4 Type-C, 1× USB-A 3.2, HDMI 2.1, SD card',
    'Platform':'Copilot+ PC certified',
    'OS':'Windows 11 Home (ARM)',
    'Retail Price':'From $1,149',
  },
  'EB-ULTRA-G1I-14-2025': {
    'Processor':'Intel Core Ultra 7 256V (Lunar Lake)',
    'NPU':'Intel AI Boost — 47 TOPS',
    'Display':'14" 2880×1800 OLED 120Hz, 400 nits, 100% DCI-P3',
    'RAM':'Up to 64GB LPDDR5x',
    'Storage':'Up to 2TB PCIe Gen4 NVMe',
    'Battery':'64Wh, 65W charging, up to 17hrs',
    'Weight':'1.1 kg / 2.3 lbs',
    'Thickness':'12.1 mm',
    'GPU':'Intel Arc 140V Graphics',
    'Connectivity':'Wi-Fi 7, Bluetooth 5.4, 5G optional',
    'Ports':'2× Thunderbolt 4, 1× USB-A 10Gbps, HDMI 2.0',
    'Security':'HP Wolf Security Pro, TPM 2.0, 9MP IR webcam',
    'OS':'Windows 11 Pro',
    'Certifications':'MIL-STD-810H, EPEAT Gold, Energy Star',
    'Retail Price':'From $2,019',
  },
  'EB-840-G11': {
    'Processor':'Intel Core Ultra 5 135U / Ultra 7 165U (Meteor Lake)',
    'NPU':'Intel AI Boost — 10 TOPS',
    'Display':'14" 1920×1200 IPS Anti-glare, 400 nits',
    'RAM':'Up to 64GB DDR5-5600',
    'Storage':'Up to 2TB PCIe Gen4 NVMe',
    'Battery':'51Wh, up to 14hrs',
    'Weight':'1.41 kg / 3.1 lbs',
    'GPU':'Intel Graphics (integrated)',
    'Connectivity':'Wi-Fi 6E, Bluetooth 5.3',
    'Ports':'2× Thunderbolt 4, 2× USB-A 3.2, HDMI 2.0, RJ-45',
    'Security':'HP Wolf Security, Sure Start, TPM 2.0, fingerprint',
    'OS':'Windows 11 Pro',
    'Certifications':'MIL-STD-810H, EPEAT Gold',
  },
  'OMEN-MAX-16-RTX5080-2025': {
    'Processor':'Intel Core Ultra 9 275HX (Arrow Lake, 24 cores, 5.4 GHz)',
    'Display':'16" QHD 2560×1600 240Hz IPS / OLED option',
    'RAM':'32GB DDR5-5600 (up to 64GB)',
    'Storage':'1TB / 2TB PCIe Gen4 NVMe',
    'GPU':'NVIDIA GeForce RTX 5080 Laptop 16GB GDDR7, 175W TGP',
    'Battery':'83Wh, 330W AC adapter',
    'Weight':'2.49 kg / 5.49 lbs',
    'Cooling':'HP Omen Tempest Cooling, vapor chamber',
    'Connectivity':'Wi-Fi 6E, Bluetooth 5.3, 2.5G LAN',
    'Ports':'3× USB-A 3.2, 1× USB4, 1× HDMI 2.1, 1× DP 2.1, SD card',
    'Display Sync':'NVIDIA G-Sync',
    'OS':'Windows 11 Home',
    'Retail Price':'From $2,399',
  },
  'OMEN-TRX-14-2025': {
    'Processor':'Intel Core Ultra 9 285H',
    'Display':'14" 2880×1800 OLED 120Hz, 400 nits',
    'RAM':'32GB LPDDR5x',
    'Storage':'1TB PCIe Gen4 NVMe',
    'GPU':'NVIDIA GeForce RTX 5070 Laptop 8GB GDDR7, 75W TGP',
    'Battery':'76Wh',
    'Weight':'1.78 kg / 3.92 lbs',
    'Connectivity':'Wi-Fi 6E, Bluetooth 5.3',
    'OS':'Windows 11 Home',
    'Retail Price':'From $1,799',
  },
  'ZB-STUDIO-16-G11': {
    'Processor':'Intel Core Ultra 9 185H (Meteor Lake)',
    'NPU':'Intel AI Boost',
    'Display':'16" 3840×2400 4K OLED 120Hz Touch, DreamColor, 100% DCI-P3',
    'RAM':'Up to 96GB DDR5',
    'Storage':'Up to 4TB PCIe Gen4 NVMe (dual slot)',
    'Battery':'99.9Wh',
    'Weight':'1.99 kg / 4.39 lbs',
    'GPU':'NVIDIA RTX 3000 Ada Generation 8GB GDDR6',
    'Connectivity':'Wi-Fi 6E, Bluetooth 5.3',
    'Ports':'2× Thunderbolt 4, 2× USB-A 3.2, HDMI 2.1, SD, RJ-45',
    'Security':'HP Wolf Security, TPM 2.0',
    'Certifications':'PANTONE Validated, ISV certified (Maya, SolidWorks, etc.)',
    'OS':'Windows 11 Pro',
  },
  'OMEN-16-2024-RTX4070': {
    'Processor':'Intel Core i9-14900HX (Raptor Lake Refresh, 24 cores)',
    'Display':'16" 2560×1600 QHD 240Hz IPS, 300 nits, 3ms',
    'RAM':'32GB DDR5-4800',
    'Storage':'1TB PCIe Gen4 NVMe',
    'GPU':'NVIDIA GeForce RTX 4070 Laptop 8GB GDDR6, 115W TGP',
    'Battery':'83Wh',
    'Weight':'2.44 kg / 5.38 lbs',
    'Cooling':'HP Omen Tempest Cooling, triple fan',
    'Connectivity':'Wi-Fi 6E, Bluetooth 5.3',
    'Ports':'3× USB-A 3.2, 1× USB-C DP, HDMI 2.1, RJ-45, SD',
    'Display Sync':'NVIDIA G-Sync',
    'OS':'Windows 11 Home',
  },
};

db.exec('BEGIN');
for (const [sku, kv] of Object.entries(specs)) {
  const pid = idMap[sku];
  if (!pid) continue;
  for (const [k, v] of Object.entries(kv)) insSpec.run(pid, k, v);
}
db.exec('COMMIT');
console.log('Specs inserted');

// ─── FIRMWARE ──────────────────────────────────────────────────────────────
const firmware = {
  'EB-840-G11': [
    { v:'01.04.10', d:'2025-03-15', n:'Security patches, Spectre/Meltdown mitigations' },
    { v:'01.03.08', d:'2024-11-20', n:'Battery calibration improvements, TPM 2.0 update' },
    { v:'01.02.05', d:'2024-07-10', n:'Initial factory firmware' },
  ],
  'OB-ULTRA-FLIP-14-2024': [
    { v:'02.01.00', d:'2025-05-10', n:'NPU driver update for AI Boost 47 TOPS optimisation' },
    { v:'01.02.05', d:'2025-01-15', n:'OLED panel power management fix' },
    { v:'01.01.00', d:'2024-10-01', n:'Launch firmware' },
  ],
  'OB-X-14-SXE-2024': [
    { v:'F.15', d:'2025-04-20', n:'Snapdragon X platform stability, NPU firmware update' },
    { v:'F.12', d:'2025-01-10', n:'Copilot+ Recall feature support' },
    { v:'F.09', d:'2024-08-01', n:'Initial Copilot+ PC release' },
  ],
  'EB-ULTRA-G1I-14-2025': [
    { v:'01.03.02', d:'2025-06-01', n:'Lunar Lake thermal improvements, Wi-Fi 7 stability' },
    { v:'01.02.00', d:'2025-03-10', n:'HP Wolf Security update, BIOS hardening' },
    { v:'01.01.00', d:'2025-02-14', n:'Launch firmware (CES 2025 models)' },
  ],
  'OMEN-MAX-16-RTX5080-2025': [
    { v:'F.08', d:'2025-05-20', n:'RTX 5080 MUX Switch optimisation, GPU power management' },
    { v:'F.05', d:'2025-02-28', n:'Arrow Lake thermal throttle fix under sustained load' },
    { v:'F.02', d:'2025-01-15', n:'CES launch firmware' },
  ],
  'ZB-STUDIO-16-G11': [
    { v:'01.05.00', d:'2025-04-10', n:'ISV driver compatibility — SolidWorks 2025 certified' },
    { v:'01.04.02', d:'2024-12-05', n:'4K OLED refresh rate stability fix' },
    { v:'01.02.00', d:'2024-06-20', n:'Initial release' },
  ],
};

db.exec('BEGIN');
for (const [sku, fws] of Object.entries(firmware)) {
  const pid = idMap[sku];
  if (!pid) continue;
  for (const fw of fws) insFw.run(pid, fw.v, fw.d, fw.n);
}
db.exec('COMMIT');
console.log('Firmware inserted');

// ─── GENERATIONAL LINEAGE ──────────────────────────────────────────────────
// Format: [ predecessorSku, successorSku ]
const lineage = [
  // Spectre → OmniBook Ultra
  ['SPECTRE-14-2022',        'SPECTRE-X360-14-2023'],
  ['SPECTRE-X360-14-2023',   'SPECTRE-X360-14-2024'],
  ['SPECTRE-X360-14-2024',   'OB-ULTRA-FLIP-14-2024'],
  ['OB-ULTRA-FLIP-14-2024',  'OB-ULTRA-FLIP-14-2025'],
  ['OB-ULTRA-14-2024',       'OB-ULTRA-14-2025'],

  // OmniBook X generation
  ['OB-X-14-SXE-2024',       'OB-X-14-2025'],

  // Envy → OmniBook 7
  ['ENVY-14-2023',            'OB7-14-2024'],
  ['ENVY-16-2023',            'OB7-16-2024'],
  ['OB7-14-2024',             'OB7-14-2025'],
  ['OB7-16-2024',             'OB7-16-2025'],

  // Pavilion → OmniBook 5
  ['PAV-14-2023',             'OB5-14-2024'],
  ['PAV-15-2023',             'OB5-15-2024'],
  ['PAV-PLUS-14-2023',        'OB7-14-2024'],
  ['PAV-PLUS-16-2023',        'OB7-16-2024'],
  ['OB5-14-2024',             'OB5-14-AMD-2025'],
  ['OB5-15-2024',             'OB5-15-AMD-2025'],

  // Dragonfly → EliteBook Ultra
  ['DRAGONFLY-G3-2022',       'DRAGONFLY-G4-2023'],
  ['DRAGONFLY-G4-2023',       'EB-ULTRA-G1I-14-2024'],
  ['EB-ULTRA-G1I-14-2024',    'EB-ULTRA-G1I-14-2025'],

  // EliteBook 840 G-series
  ['EB-840-G9-2022',          'EB-840-G10-2023'],
  ['EB-840-G10-2023',         'EB-840-G11'],
  ['EB-840-G11',              'EB-840-G12'],

  // EliteBook 860 G-series
  ['EB-860-G10-2023',         'EB-860-G11'],
  ['EB-860-G11',              'EB-860-G12'],

  // EliteBook 640 G-series
  ['EB-640-G10-2023',         'EB-640-G11'],
  ['EB-640-G11',              'EB-640-G12'],

  // ProBook G-series
  ['PB-440-G10-2023',         'PB-440-G11'],
  ['PB-440-G11',              'PB-440-G12'],
  ['PB-445-G11',              'PB-445-G12'],

  // Omen generation
  ['OMEN-16-2024-RTX4070',    'OMEN-16-2025-RTX5070'],
  ['OMEN-TRX-14-2024',        'OMEN-TRX-14-2025'],
  ['OMEN-45L-DT-2024',        'OMEN-45L-DT-2025'],

  // ZBook
  ['ZB-STUDIO-16-G11',        'ZB-STUDIO-16-G12'],
  ['ZB-FURY-16-G11',          'ZB-FURY-16-G1I-2025'],

  // ProBook old → new
  ['PB-450-G10-2023',         'PB-440-G11'],
  ['PB-240-G10',              'PB-240-G11'],
];

db.exec('BEGIN');
for (const [predSku, succSku] of lineage) {
  const predId = idMap[predSku];
  const succId = idMap[succSku];
  if (!predId || !succId) { console.warn(`  lineage skip: ${predSku} → ${succSku}`); continue; }
  db.prepare('UPDATE products SET successor_id=? WHERE id=?').run(succId, predId);
  db.prepare('UPDATE products SET predecessor_id=? WHERE id=?').run(predId, succId);
}
db.exec('COMMIT');
console.log('Lineage set');

// ─── EXPORT JSON for Next.js / Vercel ──────────────────────────────────────
const path = require('path');
const fs   = require('fs');
const out  = {
  products: db.prepare('SELECT * FROM products').all(),
  specs:    db.prepare('SELECT * FROM product_specs').all(),
  firmware: db.prepare('SELECT * FROM firmware_versions').all(),
};
const dest = path.resolve(__dirname, '../../frontend/src/data/db.json');
fs.writeFileSync(dest, JSON.stringify(out));
console.log(`JSON exported → ${dest}`);
console.log(`\nDone! ${out.products.length} products, ${out.specs.length} spec rows, ${out.firmware.length} firmware rows`);
console.log('Admin: admin / hpnav2024');
