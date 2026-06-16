-- Ejecutar en Supabase SQL Editor DESPUÉS de:
-- 1. Crear el primer usuario en Supabase Auth
-- 2. Sustituir '<USER_ID>' por el id real del usuario

-- Tenant demo
INSERT INTO tenants (nombre, slug, plan)
VALUES ('Fincas García SL', 'fincas-garcia', 'pro')
ON CONFLICT (slug) DO NOTHING;

-- Asignar tenant y rol al primer usuario
-- UPDATE perfiles
--   SET tenant_id = (SELECT id FROM tenants WHERE slug = 'fincas-garcia'),
--       rol = 'admin_fincas',
--       nombre = 'Admin',
--       apellidos = 'Demo'
--   WHERE id = '<USER_ID>';

-- Comunidades (ejecutar tras asociar tenant al usuario)
INSERT INTO comunidades (tenant_id, nombre, direccion, ciudad, codigo_postal, num_viviendas)
SELECT t.id, 'Edif. Los Pinos', 'Calle Aragón, 45', 'Barcelona', '08015', 24
FROM tenants t WHERE t.slug = 'fincas-garcia';

INSERT INTO comunidades (tenant_id, nombre, direccion, ciudad, codigo_postal, num_viviendas)
SELECT t.id, 'Residencial Mar Azul', 'Passeig de Gràcia, 12', 'Barcelona', '08007', 36
FROM tenants t WHERE t.slug = 'fincas-garcia';

INSERT INTO comunidades (tenant_id, nombre, direccion, ciudad, codigo_postal, num_viviendas)
SELECT t.id, 'Torre Montjuïc', 'Avinguda Paral·lel, 88', 'Barcelona', '08004', 12
FROM tenants t WHERE t.slug = 'fincas-garcia';

-- 10 documentos de prueba
INSERT INTO documentos (tenant_id, comunidad_id, nombre_original, nombre_display, tipo, estado, storage_path, tamano_bytes, subido_por, fecha_documento, fecha_vencimiento)
SELECT
  t.id,
  c.id,
  'acta_junta_2024.pdf', 'Acta Junta Propietarios 2024', 'acta', 'completado',
  t.slug || '/' || c.id || '/acta_junta_2024.pdf', 245000,
  (SELECT id FROM perfiles WHERE tenant_id = t.id LIMIT 1),
  '2024-03-15', NULL
FROM tenants t, comunidades c WHERE t.slug = 'fincas-garcia' AND c.nombre = 'Edif. Los Pinos';

INSERT INTO documentos (tenant_id, comunidad_id, nombre_original, nombre_display, tipo, estado, storage_path, tamano_bytes, subido_por, fecha_documento, fecha_vencimiento)
SELECT
  t.id, c.id,
  'seguro_comunidad_2024.pdf', 'Seguro Comunidad 2024', 'seguro', 'completado',
  t.slug || '/' || c.id || '/seguro_2024.pdf', 1200000,
  (SELECT id FROM perfiles WHERE tenant_id = t.id LIMIT 1),
  '2024-01-01', '2025-01-01'
FROM tenants t, comunidades c WHERE t.slug = 'fincas-garcia' AND c.nombre = 'Edif. Los Pinos';

INSERT INTO documentos (tenant_id, comunidad_id, nombre_original, nombre_display, tipo, estado, storage_path, tamano_bytes, subido_por, fecha_documento, fecha_vencimiento)
SELECT
  t.id, c.id,
  'factura_ascensor.pdf', 'Factura Mantenimiento Ascensor', 'factura', 'clasificado',
  t.slug || '/' || c.id || '/factura_asc.pdf', 85000,
  (SELECT id FROM perfiles WHERE tenant_id = t.id LIMIT 1),
  '2024-06-01', '2024-07-01'
FROM tenants t, comunidades c WHERE t.slug = 'fincas-garcia' AND c.nombre = 'Residencial Mar Azul';
