-- ============================================================
-- Imagens de seed para os produtos padrão
-- Ficheiros copiados para /app/uploads/ pelo SeedImageLoader
-- ============================================================

INSERT INTO product_images (id, product_id, url, is_primary) VALUES
  -- Smartphone XPro 128GB
  ('c1000000-0000-0000-0000-000000000001',
   'b1000000-0000-0000-0000-000000000001',
   '/uploads/seed-smartphone-1.jpg', true),
  ('c1000000-0000-0000-0000-000000000002',
   'b1000000-0000-0000-0000-000000000001',
   '/uploads/seed-smartphone-2.jpg', false),

  -- Portátil UltraSlim 14"
  ('c1000000-0000-0000-0000-000000000003',
   'b1000000-0000-0000-0000-000000000002',
   '/uploads/seed-portatil-1.jpg', true),
  ('c1000000-0000-0000-0000-000000000004',
   'b1000000-0000-0000-0000-000000000002',
   '/uploads/seed-portatil-2.jpg', false),

  -- Candeeiro de Mesa LED Nórdico
  ('c1000000-0000-0000-0000-000000000005',
   'b1000000-0000-0000-0000-000000000003',
   '/uploads/seed-candeeiro-1.jpg', true),
  ('c1000000-0000-0000-0000-000000000006',
   'b1000000-0000-0000-0000-000000000003',
   '/uploads/seed-candeeiro-2.jpg', false),

  -- Halteres Ajustáveis 2–24kg
  ('c1000000-0000-0000-0000-000000000007',
   'b1000000-0000-0000-0000-000000000004',
   '/uploads/seed-halteres-1.jpg', true),
  ('c1000000-0000-0000-0000-000000000008',
   'b1000000-0000-0000-0000-000000000004',
   '/uploads/seed-halteres-2.jpg', false);
