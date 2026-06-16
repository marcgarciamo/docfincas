# DocFincas — Hoja de Ruta del Proyecto

SaaS de gestión documental para administraciones de fincas.

---

## Stack técnico

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS v4 |
| Componentes | shadcn/ui v4 (base-ui, **sin** radix — no existe `asChild`) |
| Base de datos | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Deploy | Vercel |

---

## Convenciones importantes

- **Proxy en Next.js 16:** el fichero se llama `src/proxy.ts` y exporta `proxy` (no `middleware`).
- **shadcn/ui base-ui:** `SidebarMenuButton` usa prop `render` en lugar de `asChild`.
- **Env vars vacías:** usar `||` para fallback, no `??` (string vacío `''` es falsy pero `??` no lo captura).
- **SQL:** las migraciones se ejecutan manualmente en el SQL Editor de Supabase.
- **Tipos Supabase:** generar con `supabase gen types typescript --project-id <ID> > src/types/database.ts`.

## Gotcha: creación del primer usuario en Supabase

El trigger `handle_new_user` puede dar `Database error creating new user`. Workaround:

```sql
-- 1. Deshabilitar el trigger
ALTER TABLE auth.users DISABLE TRIGGER on_auth_user_created;
```

Luego crear el usuario en **Authentication → Add user → Create new user**.

```sql
-- 2. Rehabilitar y crear el perfil manualmente (sustituir <UUID> y <EMAIL>)
ALTER TABLE auth.users ENABLE TRIGGER on_auth_user_created;

INSERT INTO perfiles (id, email, rol)
VALUES ('<UUID>', '<EMAIL>', 'admin_fincas');

INSERT INTO tenants (nombre, slug, plan)
VALUES ('Fincas García SL', 'fincas-garcia', 'pro');

UPDATE perfiles
  SET tenant_id = (SELECT id FROM tenants WHERE slug = 'fincas-garcia'),
      nombre = 'Admin',
      apellidos = 'Demo'
  WHERE id = '<UUID>';
```

---

## FASE 1 — MVP ✅ (2026-06-16)

### Prompt 1 — Scaffold del proyecto ✅

**Objetivo:** Crear la base del proyecto con todas las dependencias y estructura de carpetas.

**Ejecutado:**
- `create-next-app` con TypeScript, App Router, `src/`, import alias `@/*`
- Dependencias: `@supabase/supabase-js`, `@supabase/ssr`, `lucide-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, `date-fns`, `clsx`, `tailwind-merge`, `class-variance-authority`
- shadcn/ui init + componentes: button, card, input, label, select, textarea, dialog, sheet, dropdown-menu, table, badge, avatar, sonner, sidebar, navigation-menu, progress, skeleton, separator, scroll-area, command, popover
- Estructura de carpetas completa (ver árbol en `src/`)
- `.env.local` con variables vacías · `.env.example` · `prettier.config.js`
- `tsconfig.json` con paths `@/components/*`, `@/lib/*`, `@/types/*`, `@/hooks/*`
- Tipos base en `src/types/app.ts`: `UserRole`, `TipoDocumento`, `EstadoDocumento`, `Perfil`, `Comunidad`, `Documento`, etc.

**Verificación:**
- [x] `npm run build` sin errores TypeScript
- [x] Estructura de carpetas creada
- [x] `.env.local` existe con variables vacías
- [x] shadcn/ui instalado (`src/components/ui/`)

---

### Prompt 2 — Supabase: BD, Auth y Storage ✅

**Objetivo:** Configurar el esquema de base de datos, autenticación, RLS y Storage.

**SQL a ejecutar en Supabase (manualmente):**

Archivo de referencia: `src/lib/supabase/seed.sql`

Tablas creadas:
- `tenants` — administraciones de fincas (organizaciones SaaS)
- `perfiles` — extiende `auth.users`, incluye `tenant_id` y `rol`
- `comunidades` — edificios/fincas por tenant
- `documentos` — documentos con OCR, embeddings, metadatos IA
- `usuario_comunidades` — permisos usuario ↔ comunidad
- `audit_log` — trazabilidad de acciones

ENUMs: `user_role`, `tipo_documento`, `estado_documento`

Índices: FTS en español (`gin to_tsvector`), ivfflat para embeddings vector

Triggers: `update_updated_at()`, `handle_new_user()` (crea perfil al registrarse)

RLS activado en todas las tablas con políticas por `tenant_id`.

**Storage:**
- Bucket `documentos` (privado, 50 MB, PDF/JPG/PNG/TIFF)
- Políticas: upload/read solo autenticado

**Clientes Supabase implementados:**
- `src/lib/supabase/client.ts` — browser (`createBrowserClient`)
- `src/lib/supabase/server.ts` — server/SSR (`createServerClient` + cookies)
- `src/proxy.ts` — protección de rutas (redirige a `/login` si no autenticado)

**Pasos manuales pendientes al configurar Supabase:**
1. Crear proyecto en [supabase.com](https://supabase.com)
2. Copiar `Project URL`, `anon key` y `service_role key` a `.env.local`
3. Ejecutar el SQL del esquema en SQL Editor
4. Crear bucket `documentos` en Storage
5. Ejecutar políticas de storage
6. Crear primer usuario en Supabase Auth
7. Ejecutar seed de datos de prueba (ver `seed.sql`)

**Verificación:**
- [ ] Todas las tablas en Supabase (Table Editor)
- [ ] Bucket `documentos` creado
- [ ] `.env.local` con credenciales reales
- [ ] `npm run dev` sin errores de conexión

---

### Prompt 3 — Auth UI y Dashboard Layout ✅

**Objetivo:** Login funcional + layout del dashboard con sidebar, header y navegación por roles.

**Implementado:**

`src/app/(auth)/login/page.tsx`
- Diseño dos columnas: branding (slate-950) + formulario
- react-hook-form + zod (email + contraseña)
- `supabase.auth.signInWithPassword()`
- Magic link como alternativa
- Mensajes de error en español

`src/app/(dashboard)/layout.tsx`
- `SidebarProvider` + `AppSidebar` + `Header`

`src/components/layout/AppSidebar.tsx`
- Navegación: Inicio · Comunidades · Documentos · Búsqueda · Usuarios (solo admin) · Configuración
- Filtra items según `rol` del usuario
- Footer con nombre de usuario, `RoleBadge` y botón logout

`src/components/layout/Header.tsx`
- `SidebarTrigger` · `BreadcrumbNav` · Bell (placeholder) · Avatar dropdown (Perfil / Cerrar sesión)

`src/app/(dashboard)/page.tsx` — Dashboard principal
- 4 KPI cards: Total docs · Pendientes OCR · Comunidades activas · Vencimientos próximos
- Tabla "Últimos documentos" con StatusBadge + TipoBadge
- Panel "Vencimientos próximos" con semáforo rojo/naranja/amarillo

`src/hooks/useAuth.ts`
- Devuelve `{ perfil, loading, signOut }`
- Suscripción a cambios de auth

Componentes compartidos:
- `StatusBadge` — 6 estados con colores
- `TipoBadge` — 8 tipos con colores
- `RoleBadge` — 5 roles con colores
- `EmptyState` — componente genérico con icono, título, descripción y acción opcional

`src/app/api/auth/callback/route.ts` — intercambia code por sesión (magic link / OAuth)

**Verificación:**
- [ ] Login funciona con usuario de Supabase Auth
- [ ] Dashboard layout visible con sidebar y header
- [ ] 4 KPI cards visibles (aunque muestren 0)
- [ ] Navegación entre rutas funciona
- [ ] `useAuth()` devuelve el perfil del usuario

---

### Prompt 4 — Gestión de Documentos y Upload ✅

**Objetivo:** Módulo completo de documentos: listado, filtros, upload drag & drop, visor PDF.

**API Routes:**

`GET /api/documentos` — lista con filtros: `tipo`, `estado`, `comunidad_id`, `q` (FTS), `page`

`POST /api/documentos` — crea registro tras upload al storage (recibe `storage_path`, `nombre_original`, etc.)

`GET /api/documentos/[id]` — genera URL firmada (1h) para ver el fichero + registra en audit_log

`PATCH /api/documentos/[id]` — actualiza `tipo`, `comunidad_id`, `nombre_display`, `fecha_vencimiento`

`DELETE /api/documentos/[id]` — elimina del storage y de la BD + registra en audit_log

`GET /api/comunidades` — lista comunidades del tenant

`POST /api/comunidades` — crea nueva comunidad

`GET /api/busqueda` — búsqueda FTS en `texto_ocr`

**Páginas:**

`/documentos` — vista tabla/grid · filtros por URL params · botón subir

`/comunidades` — grid de cards · CRUD con dialog (react-hook-form + zod)

`/busqueda` — búsqueda FTS

`/comunidades/[id]/documentos` — documentos filtrados por comunidad

**Componentes:**

`DocumentTable` — tabla paginada con dropdown acciones (Ver · Descargar · Editar · Eliminar)

`DocumentCard` — card para vista grid

`DocumentFilters` — filtros por comunidad, tipo, estado, texto libre (modifican URL params)

`DocumentViewer` — Dialog con iframe PDF (URL firmada) + panel de metadatos + texto OCR

`UploadZone` — Sheet con drag & drop, progress por archivo, upload directo a Supabase Storage

`ComunidadCard` — card con stats (nº docs, nº viviendas) + link a documentos

`ComunidadSelector` — select reutilizable de comunidades

**Hooks:**

`useDocumentos(filtros)` — fetch con `URLSearchParams`, re-fetch cuando cambian filtros

`useComunidades()` — fetch lista de comunidades del tenant

**Verificación:**
- [ ] Subir un PDF → aparece en tabla
- [ ] Filtros funcionan
- [ ] Visor PDF se abre al hacer click
- [ ] Comunidades se listan y se puede crear una nueva
- [ ] Upload muestra progress por archivo

---

## FASE 2 — Pipeline OCR + Clasificación IA (pendiente)

**Objetivo:** Procesar PDFs con OCR, extraer metadatos con IA y clasificar automáticamente.

Tecnologías previstas:
- Azure Document Intelligence (OCR + extracción estructurada)
- OpenAI `text-embedding-3-small` (embeddings para búsqueda semántica)
- GPT-4o (clasificación y extracción de metadatos)
- Supabase Edge Functions (procesamiento asíncrono)
- `pgvector` (búsqueda semántica con embeddings)

Pasos planificados:
1. Webhook en Supabase que detecta nuevos documentos con estado `pendiente_ocr`
2. Edge Function llama a Azure Document Intelligence → guarda `texto_ocr` y `paginas`
3. GPT-4o clasifica el documento → actualiza `tipo` y `confianza_clasificacion`
4. GPT-4o extrae metadatos específicos → guarda en `metadatos_ia` (JSONB)
5. Genera embedding con OpenAI → guarda en columna `embedding` (vector 1536)
6. Actualiza estado a `completado` o `revision_manual`

---

## FASE 3 — Búsqueda Semántica (pendiente)

**Objetivo:** Búsqueda híbrida (FTS + semántica) sobre el corpus de documentos.

- Endpoint `/api/busqueda` con modo semántico (embeddings) + FTS en paralelo
- Reranking por relevancia combinada
- UI: resultados con snippet de texto resaltado

---

## FASE 4 — Gestión de Usuarios y Roles (pendiente)

**Objetivo:** Panel de administración de usuarios dentro del tenant.

- Página `/usuarios`: listado de perfiles con rol y estado
- Invitar usuarios por email (crearlos en Supabase Auth)
- Cambiar rol / desactivar usuario
- Asignar permisos de comunidad (`usuario_comunidades`)

---

## FASE 5 — Vencimientos y Alertas (pendiente)

**Objetivo:** Sistema de alertas proactivas por vencimientos de documentos.

- Cron job que revisa `fecha_vencimiento` próximos N días
- Email digest semanal (Resend / SendGrid)
- Notificaciones in-app (tabla `notificaciones`)
- Dashboard widget de vencimientos por comunidad

---

## FASE 6 — Multi-tenant y Planes (pendiente)

**Objetivo:** Soporte completo multi-tenant con planes y límites.

- Página de onboarding para crear nuevo tenant
- Planes: basic (X docs/mes) · pro · enterprise
- Métricas de uso por tenant
- Panel superadmin (`rol = 'superadmin'`)

---

## Variables de entorno requeridas

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000   # https://docfincas.vercel.app en prod

# Fase 2 (OCR + IA)
AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT=
AZURE_DOCUMENT_INTELLIGENCE_KEY=
OPENAI_API_KEY=
```

---

## Comandos útiles

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Generar tipos de Supabase
supabase gen types typescript --project-id <PROJECT_ID> > src/types/database.ts

# Deploy a Vercel
vercel --prod
```

---

## Estructura de carpetas

```
src/
├── app/
│   ├── (auth)/login/page.tsx          ← Login
│   ├── (dashboard)/
│   │   ├── layout.tsx                 ← Sidebar + Header
│   │   ├── page.tsx                   ← Dashboard KPIs
│   │   ├── comunidades/               ← CRUD comunidades
│   │   ├── documentos/                ← Listado + filtros
│   │   ├── busqueda/                  ← Búsqueda FTS
│   │   ├── usuarios/                  ← Gestión usuarios
│   │   └── configuracion/
│   └── api/
│       ├── auth/callback/route.ts
│       ├── documentos/route.ts        ← GET lista · POST crear
│       ├── documentos/[id]/route.ts   ← GET URL firmada · PATCH · DELETE
│       ├── comunidades/route.ts
│       └── busqueda/route.ts
├── components/
│   ├── ui/                            ← shadcn/ui (no tocar)
│   ├── layout/                        ← AppSidebar · Header · BreadcrumbNav
│   ├── documentos/                    ← Table · Card · Filters · Viewer · UploadZone
│   ├── comunidades/                   ← ComunidadCard · ComunidadSelector
│   └── shared/                        ← StatusBadge · RoleBadge · EmptyState
├── lib/
│   ├── supabase/
│   │   ├── client.ts                  ← Browser client
│   │   ├── server.ts                  ← Server/SSR client
│   │   └── seed.sql                   ← SQL schema + datos prueba
│   └── validations/                   ← Schemas zod
├── hooks/
│   ├── useAuth.ts
│   ├── useDocumentos.ts
│   └── useComunidades.ts
├── types/
│   ├── app.ts                         ← Tipos propios
│   └── database.ts                    ← Tipos generados por Supabase CLI
└── proxy.ts                           ← Auth guard (Next.js 16 "proxy")
```
