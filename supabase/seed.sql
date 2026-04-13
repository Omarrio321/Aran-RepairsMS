-- ============================================================
-- Aran Smartphone Repairs — Seed Data
-- ============================================================
-- Run after migration: supabase db seed
-- NOTE: Create the admin user via Supabase Dashboard Auth first,
-- then insert into profiles using that user's UUID.
-- ============================================================

-- ============================================================
-- DEVICE TYPES
-- ============================================================
insert into device_types (id, name, slug, icon, sort_order) values
  ('dt-smartphone', 'Smartphone',  'smartphone',  'smartphone',  1),
  ('dt-tablet',     'Tablet',      'tablet',      'tablet',      2),
  ('dt-laptop',     'Laptop',      'laptop',      'laptop',      3),
  ('dt-smartwatch', 'Smartwatch',  'smartwatch',  'watch',       4),
  ('dt-console',    'Console',     'console',     'gamepad-2',   5)
on conflict (slug) do nothing;

-- ============================================================
-- BRANDS (Smartphones)
-- ============================================================
insert into brands (id, device_type_id, name, slug) values
  ('br-apple',    'dt-smartphone', 'Apple',    'apple'),
  ('br-samsung',  'dt-smartphone', 'Samsung',  'samsung'),
  ('br-google',   'dt-smartphone', 'Google',   'google'),
  ('br-xiaomi',   'dt-smartphone', 'Xiaomi',   'xiaomi'),
  ('br-oneplus',  'dt-smartphone', 'OnePlus',  'oneplus'),
  ('br-huawei',   'dt-smartphone', 'Huawei',   'huawei'),
  ('br-sony',     'dt-smartphone', 'Sony',     'sony'),
  ('br-microsoft','dt-laptop',     'Microsoft','microsoft')
on conflict (device_type_id, slug) do nothing;

-- ============================================================
-- MODELS — Apple
-- ============================================================
insert into models (id, brand_id, name, release_year, active) values
  ('m-iphone15pro',  'br-apple', 'iPhone 15 Pro',  2023, true),
  ('m-iphone15',     'br-apple', 'iPhone 15',       2023, true),
  ('m-iphone14pro',  'br-apple', 'iPhone 14 Pro',  2022, true),
  ('m-iphone14',     'br-apple', 'iPhone 14',       2022, true),
  ('m-iphone13',     'br-apple', 'iPhone 13',       2021, true),
  ('m-iphone12',     'br-apple', 'iPhone 12',       2020, true),
  ('m-iphonese3',    'br-apple', 'iPhone SE (3rd)',  2022, true)
on conflict (brand_id, name) do nothing;

-- Models — Samsung
insert into models (id, brand_id, name, release_year, active) values
  ('m-s24ultra', 'br-samsung', 'Galaxy S24 Ultra', 2024, true),
  ('m-s24',      'br-samsung', 'Galaxy S24',        2024, true),
  ('m-s23ultra', 'br-samsung', 'Galaxy S23 Ultra', 2023, true),
  ('m-s23',      'br-samsung', 'Galaxy S23',        2023, true),
  ('m-a54',      'br-samsung', 'Galaxy A54',        2023, true),
  ('m-a34',      'br-samsung', 'Galaxy A34',        2023, true)
on conflict (brand_id, name) do nothing;

-- Models — Google
insert into models (id, brand_id, name, release_year, active) values
  ('m-pixel8pro', 'br-google', 'Pixel 8 Pro', 2023, true),
  ('m-pixel8',    'br-google', 'Pixel 8',     2023, true),
  ('m-pixel7pro', 'br-google', 'Pixel 7 Pro', 2022, true),
  ('m-pixel7',    'br-google', 'Pixel 7',     2022, true)
on conflict (brand_id, name) do nothing;

-- Models — Xiaomi
insert into models (id, brand_id, name, release_year, active) values
  ('m-mi14', 'br-xiaomi', 'Xiaomi 14',      2024, true),
  ('m-mi13', 'br-xiaomi', 'Xiaomi 13',      2023, true),
  ('m-rdmi12','br-xiaomi', 'Redmi Note 12', 2023, true)
on conflict (brand_id, name) do nothing;

-- Models — OnePlus
insert into models (id, brand_id, name, release_year, active) values
  ('m-op12',  'br-oneplus', 'OnePlus 12',  2024, true),
  ('m-op11',  'br-oneplus', 'OnePlus 11',  2023, true),
  ('m-opnord','br-oneplus', 'Nord CE 3',   2023, true)
on conflict (brand_id, name) do nothing;

-- Models — Sony
insert into models (id, brand_id, name, release_year, active) values
  ('m-xz5',   'br-sony', 'Xperia 1 V',  2023, true),
  ('m-xz5c',  'br-sony', 'Xperia 5 V',  2023, true),
  ('m-x10iv', 'br-sony', 'Xperia 10 V', 2023, true)
on conflict (brand_id, name) do nothing;

-- ============================================================
-- REPAIR TYPES
-- ============================================================
insert into repair_types (id, name, description, base_duration_minutes, icon) values
  ('rt-screen',   'Screen Replacement',  'Replace cracked or broken display',                60,  'monitor'),
  ('rt-battery',  'Battery Replacement', 'Replace degraded or swollen battery',              45,  'battery'),
  ('rt-charging', 'Charging Port',       'Fix or replace charging port / USB-C connector',   30,  'plug'),
  ('rt-backglass','Back Glass',          'Replace shattered rear glass panel',               45,  'layers'),
  ('rt-camera',   'Camera Repair',       'Fix front or rear camera module issues',           60,  'camera'),
  ('rt-speaker',  'Speaker / Mic',       'Repair or replace speaker or microphone',          30,  'volume-2'),
  ('rt-water',    'Water Damage',        'Clean and treat water-damaged components',         120, 'droplets'),
  ('rt-software', 'Software / Reset',    'iOS/Android restore, unlocking, data recovery',    30,  'cpu')
on conflict (name) do nothing;

-- ============================================================
-- PRICING MATRIX — model × repair_type
-- ============================================================

-- iPhone 15 Pro
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-iphone15pro', 'rt-screen',   37900, true),
  ('m-iphone15pro', 'rt-battery',  9900,  true),
  ('m-iphone15pro', 'rt-charging', 7900,  true),
  ('m-iphone15pro', 'rt-backglass',16900, true),
  ('m-iphone15pro', 'rt-camera',   19900, true),
  ('m-iphone15pro', 'rt-speaker',  7900,  true),
  ('m-iphone15pro', 'rt-water',    4900,  true),
  ('m-iphone15pro', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- iPhone 15
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-iphone15', 'rt-screen',   29900, true),
  ('m-iphone15', 'rt-battery',  8900,  true),
  ('m-iphone15', 'rt-charging', 7900,  true),
  ('m-iphone15', 'rt-backglass',13900, true),
  ('m-iphone15', 'rt-camera',   17900, true),
  ('m-iphone15', 'rt-speaker',  7900,  true),
  ('m-iphone15', 'rt-water',    4900,  true),
  ('m-iphone15', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- iPhone 14 Pro
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-iphone14pro', 'rt-screen',   34900, true),
  ('m-iphone14pro', 'rt-battery',  8900,  true),
  ('m-iphone14pro', 'rt-charging', 7900,  true),
  ('m-iphone14pro', 'rt-backglass',14900, true),
  ('m-iphone14pro', 'rt-camera',   18900, true),
  ('m-iphone14pro', 'rt-speaker',  7900,  true),
  ('m-iphone14pro', 'rt-water',    4900,  true),
  ('m-iphone14pro', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- iPhone 14
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-iphone14', 'rt-screen',   24900, true),
  ('m-iphone14', 'rt-battery',  7900,  true),
  ('m-iphone14', 'rt-charging', 6900,  true),
  ('m-iphone14', 'rt-backglass',11900, true),
  ('m-iphone14', 'rt-camera',   15900, true),
  ('m-iphone14', 'rt-speaker',  6900,  true),
  ('m-iphone14', 'rt-water',    4900,  true),
  ('m-iphone14', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- iPhone 13
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-iphone13', 'rt-screen',   19900, true),
  ('m-iphone13', 'rt-battery',  6900,  true),
  ('m-iphone13', 'rt-charging', 5900,  true),
  ('m-iphone13', 'rt-backglass',9900,  true),
  ('m-iphone13', 'rt-camera',   13900, true),
  ('m-iphone13', 'rt-speaker',  5900,  true),
  ('m-iphone13', 'rt-water',    4900,  true),
  ('m-iphone13', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- iPhone 12
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-iphone12', 'rt-screen',   16900, true),
  ('m-iphone12', 'rt-battery',  5900,  true),
  ('m-iphone12', 'rt-charging', 5900,  true),
  ('m-iphone12', 'rt-backglass',8900,  true),
  ('m-iphone12', 'rt-camera',   11900, true),
  ('m-iphone12', 'rt-speaker',  5900,  true),
  ('m-iphone12', 'rt-water',    4900,  true),
  ('m-iphone12', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- Samsung Galaxy S24 Ultra
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-s24ultra', 'rt-screen',   44900, true),
  ('m-s24ultra', 'rt-battery',  9900,  true),
  ('m-s24ultra', 'rt-charging', 7900,  true),
  ('m-s24ultra', 'rt-backglass',17900, true),
  ('m-s24ultra', 'rt-camera',   21900, true),
  ('m-s24ultra', 'rt-speaker',  7900,  true),
  ('m-s24ultra', 'rt-water',    4900,  true),
  ('m-s24ultra', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- Samsung Galaxy S24
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-s24', 'rt-screen',   29900, true),
  ('m-s24', 'rt-battery',  8900,  true),
  ('m-s24', 'rt-charging', 6900,  true),
  ('m-s24', 'rt-backglass',12900, true),
  ('m-s24', 'rt-camera',   16900, true),
  ('m-s24', 'rt-speaker',  6900,  true),
  ('m-s24', 'rt-water',    4900,  true),
  ('m-s24', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- Samsung Galaxy A54
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-a54', 'rt-screen',   14900, true),
  ('m-a54', 'rt-battery',  5900,  true),
  ('m-a54', 'rt-charging', 4900,  true),
  ('m-a54', 'rt-backglass',6900,  true),
  ('m-a54', 'rt-camera',   9900,  true),
  ('m-a54', 'rt-speaker',  4900,  true),
  ('m-a54', 'rt-water',    4900,  true),
  ('m-a54', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- Google Pixel 8 Pro
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-pixel8pro', 'rt-screen',   32900, true),
  ('m-pixel8pro', 'rt-battery',  8900,  true),
  ('m-pixel8pro', 'rt-charging', 6900,  true),
  ('m-pixel8pro', 'rt-backglass',13900, true),
  ('m-pixel8pro', 'rt-camera',   17900, true),
  ('m-pixel8pro', 'rt-speaker',  6900,  true),
  ('m-pixel8pro', 'rt-water',    4900,  true),
  ('m-pixel8pro', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- Google Pixel 8
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-pixel8', 'rt-screen',   24900, true),
  ('m-pixel8', 'rt-battery',  7900,  true),
  ('m-pixel8', 'rt-charging', 5900,  true),
  ('m-pixel8', 'rt-backglass',10900, true),
  ('m-pixel8', 'rt-camera',   14900, true),
  ('m-pixel8', 'rt-speaker',  5900,  true),
  ('m-pixel8', 'rt-water',    4900,  true),
  ('m-pixel8', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- Xiaomi 14
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-mi14', 'rt-screen',   22900, true),
  ('m-mi14', 'rt-battery',  6900,  true),
  ('m-mi14', 'rt-charging', 5900,  true),
  ('m-mi14', 'rt-backglass',9900,  true),
  ('m-mi14', 'rt-camera',   13900, true),
  ('m-mi14', 'rt-speaker',  5900,  true),
  ('m-mi14', 'rt-water',    4900,  true),
  ('m-mi14', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- OnePlus 12
insert into model_repair_prices (model_id, repair_type_id, price_cents, active) values
  ('m-op12', 'rt-screen',   24900, true),
  ('m-op12', 'rt-battery',  7900,  true),
  ('m-op12', 'rt-charging', 5900,  true),
  ('m-op12', 'rt-backglass',10900, true),
  ('m-op12', 'rt-camera',   14900, true),
  ('m-op12', 'rt-speaker',  5900,  true),
  ('m-op12', 'rt-water',    4900,  true),
  ('m-op12', 'rt-software', 3900,  true)
on conflict (model_id, repair_type_id) do nothing;

-- ============================================================
-- PRODUCTS (refurbished phones + accessories)
-- ============================================================
insert into products (sku, name, category, brand, model, description, price_cents, stock, condition, status) values
  ('RFB-IP14-128-BLK', 'iPhone 14 128GB Black (Refurbished)',
   'refurbished_phone', 'Apple', 'iPhone 14',
   'Fully tested, cleaned, and reset. Battery health 87%+. Minor cosmetic wear. 30-day warranty.',
   54900, 2, 'good', 'active'),

  ('RFB-IP13-128-BLU', 'iPhone 13 128GB Blue (Refurbished)',
   'refurbished_phone', 'Apple', 'iPhone 13',
   'Excellent condition. Battery health 91%+. Screen and back glass pristine. 30-day warranty.',
   44900, 3, 'like_new', 'active'),

  ('RFB-S23-256-GRN', 'Samsung Galaxy S23 256GB Green (Refurbished)',
   'refurbished_phone', 'Samsung', 'Galaxy S23',
   'Grade B: minor scratches on back. Full functionality, battery 89%+. 30-day warranty.',
   42900, 1, 'good', 'active'),

  ('RFB-IP12-64-BLK', 'iPhone 12 64GB Black (Refurbished)',
   'refurbished_phone', 'Apple', 'iPhone 12',
   'Grade C: visible wear but fully functional. Fresh battery (100%). 14-day warranty.',
   29900, 4, 'fair', 'active'),

  ('ACC-CASE-IP15-CLR', 'Transparent Case — iPhone 15/15 Pro',
   'accessory', 'Generic', NULL,
   'Military-grade drop protection. MagSafe compatible. Precise cutouts.',
   1490, 20, 'na', 'active'),

  ('ACC-CASE-S24-BLK', 'Slim Matte Case — Galaxy S24',
   'accessory', 'Generic', NULL,
   'Ultra-thin matte finish, anti-fingerprint. Wireless charging compatible.',
   1290, 15, 'na', 'active'),

  ('ACC-GLASS-IP15', 'Tempered Glass Screen Protector — iPhone 15',
   'accessory', 'Generic', NULL,
   '9H hardness, full coverage, oleophobic coating. 2-pack.',
   990, 30, 'na', 'active'),

  ('ACC-GLASS-S24', 'Tempered Glass — Samsung Galaxy S24 / S23',
   'accessory', 'Generic', NULL,
   'Edge-to-edge coverage, fingerprint sensor compatible.',
   990, 25, 'na', 'active'),

  ('PWR-CABLE-USBC-1M', 'USB-C to USB-C Cable 1m (60W)',
   'power', 'Generic', NULL,
   'Nylon braided, 60W fast charge, USB 2.0 data transfer.',
   1290, 40, 'na', 'active'),

  ('PWR-CHARGER-20W', '20W USB-C Wall Charger',
   'power', 'Generic', NULL,
   'GaN charger, compact design, EU plug. Compatible with iPhone and Android.',
   1990, 18, 'na', 'active'),

  ('AUD-EARBUDS-TWS', 'Wireless Earbuds TWS (Bluetooth 5.3)',
   'audio', 'Generic', NULL,
   '25hr total battery, IPX5 water resistance, touch controls. AAC/SBC codec.',
   2990, 8, 'na', 'active'),

  ('ACC-MAGSAFE-WALLET', 'MagSafe Card Wallet — Leather',
   'accessory', 'Generic', NULL,
   'Holds 2-3 cards. Strong MagSafe attachment. Compatible with iPhone 12 and newer.',
   2490, 12, 'na', 'active')
on conflict (sku) do nothing;

-- ============================================================
-- HOW TO CREATE YOUR FIRST ADMIN USER
-- ============================================================
-- 1. Go to Supabase Dashboard → Authentication → Users → Add User
-- 2. Set email and a strong password
-- 3. Copy the UUID from the Users list
-- 4. Run this (replace the UUIDs and name):
--
-- insert into profiles (id, full_name, role, active) values
--   ('<your-user-uuid>', 'Omar Admin', 'admin', true);
--
-- ============================================================
