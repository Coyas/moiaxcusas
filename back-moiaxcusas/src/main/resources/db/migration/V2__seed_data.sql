-- ============================================================
-- Utilizadores padrão  (password de ambos: "password")
-- BCrypt cost=10 de "password":
--   $2b$10$mGFc.GOpxT1OqYKe3nVbkuRv.CneA134dWFgpkMq.0089r2ZOYU82
-- ============================================================

INSERT INTO users (id, name, email, password_hash, phone, role) VALUES
  (gen_random_uuid(), 'Administrador', 'admin@moiaxcusas.com',
   '$2b$10$mGFc.GOpxT1OqYKe3nVbkuRv.CneA134dWFgpkMq.0089r2ZOYU82',
   '+351 900 000 001', 'ADMIN'),
  (gen_random_uuid(), 'Cliente Demo',  'cliente@moiaxcusas.com',
   '$2b$10$mGFc.GOpxT1OqYKe3nVbkuRv.CneA134dWFgpkMq.0089r2ZOYU82',
   '+351 900 000 002', 'CUSTOMER');

-- ============================================================
-- Categorias
-- ============================================================

INSERT INTO categories (id, name, slug, parent_id) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Eletrónica',    'eletronica',    NULL),
  ('a1000000-0000-0000-0000-000000000002', 'Casa & Jardim', 'casa-jardim',   NULL),
  ('a1000000-0000-0000-0000-000000000003', 'Desporto',      'desporto',      NULL),
  ('a1000000-0000-0000-0000-000000000004', 'Telemóveis',    'telemoveis',    'a1000000-0000-0000-0000-000000000001'),
  ('a1000000-0000-0000-0000-000000000005', 'Computadores',  'computadores',  'a1000000-0000-0000-0000-000000000001'),
  ('a1000000-0000-0000-0000-000000000006', 'Decoração',     'decoracao',     'a1000000-0000-0000-0000-000000000002'),
  ('a1000000-0000-0000-0000-000000000007', 'Fitness',       'fitness',       'a1000000-0000-0000-0000-000000000003');

-- ============================================================
-- Produtos
-- ============================================================

INSERT INTO products (id, name, description, price, stock, category_id, status) VALUES
  ('b1000000-0000-0000-0000-000000000001',
   'Smartphone XPro 128GB',
   'Ecrã AMOLED 6.7", câmara tripla 108MP, bateria 5000mAh, 5G. O telemóvel mais completo da gama média-alta.',
   349.99, 25,
   'a1000000-0000-0000-0000-000000000004', 'ACTIVE'),

  ('b1000000-0000-0000-0000-000000000002',
   'Portátil UltraSlim 14"',
   'Processador Intel Core i5 de 12ª geração, 16GB RAM, SSD 512GB, bateria até 12 horas. Ideal para trabalho e estudo.',
   799.00, 12,
   'a1000000-0000-0000-0000-000000000005', 'ACTIVE'),

  ('b1000000-0000-0000-0000-000000000003',
   'Candeeiro de Mesa LED Nórdico',
   'Design minimalista escandinavo, luz quente regulável 3000-6500K, carregador USB-C integrado na base.',
   59.90, 40,
   'a1000000-0000-0000-0000-000000000006', 'ACTIVE'),

  ('b1000000-0000-0000-0000-000000000004',
   'Halteres Ajustáveis 2–24kg',
   'Par de halteres com ajuste rápido de peso. 10 configurações de 2kg a 24kg. Substituem 10 pares de halteres.',
   189.00, 8,
   'a1000000-0000-0000-0000-000000000007', 'ACTIVE');
