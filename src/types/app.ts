export type UserRole = 'superadmin' | 'admin_fincas' | 'empleado' | 'propietario' | 'proveedor'

export type TipoDocumento =
  | 'acta'
  | 'factura'
  | 'contrato'
  | 'seguro'
  | 'incidencia'
  | 'certificado'
  | 'comunicacion'
  | 'otro'

export type EstadoDocumento =
  | 'pendiente_ocr'
  | 'procesando'
  | 'clasificado'
  | 'revision_manual'
  | 'completado'
  | 'error'

export type EstadoProcesamiento = 'idle' | 'loading' | 'success' | 'error'

export interface Tenant {
  id: string
  nombre: string
  slug: string
  plan: 'basic' | 'pro' | 'enterprise'
  created_at: string
}

export interface Perfil {
  id: string
  tenant_id: string | null
  nombre: string | null
  apellidos: string | null
  email: string
  rol: UserRole
  avatar_url: string | null
  activo: boolean
  created_at: string
  updated_at: string
  tenants?: Tenant | null
}

export interface Comunidad {
  id: string
  tenant_id: string
  nombre: string
  direccion: string
  ciudad: string
  codigo_postal: string
  cif?: string
  num_viviendas?: number
  created_at: string
}

export interface Documento {
  id: string
  tenant_id: string
  comunidad_id?: string
  nombre_original: string
  nombre_display: string
  tipo: TipoDocumento
  estado: EstadoDocumento
  storage_path: string
  storage_url?: string
  tamano_bytes: number
  paginas?: number
  texto_ocr?: string
  metadatos_ia?: Record<string, unknown>
  confianza_clasificacion?: number
  subido_por: string
  created_at: string
  updated_at: string
  comunidades?: { nombre: string } | null
}

export interface MetadatosFactura {
  numero_factura?: string
  proveedor?: string
  fecha_emision?: string
  fecha_vencimiento?: string
  importe_base?: number
  iva?: number
  total?: number
  concepto?: string
}

export interface UploadProgress {
  file: File
  progress: number
  estado: EstadoProcesamiento
  error?: string
  documento_id?: string
}

export interface DocumentosFiltros {
  tipo?: TipoDocumento | ''
  estado?: EstadoDocumento | ''
  comunidad_id?: string
  q?: string
  page?: number
}
