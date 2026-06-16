import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: perfil } = await supabase.from('perfiles').select('tenant_id').eq('id', user.id).single()
  if (!perfil?.tenant_id) return NextResponse.json({ error: 'No tenant' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const tipo = searchParams.get('tipo')
  const estado = searchParams.get('estado')
  const comunidad_id = searchParams.get('comunidad_id')
  const q = searchParams.get('q')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = 20

  let query = supabase
    .from('documentos')
    .select('*, comunidades(nombre)', { count: 'exact' })
    .eq('tenant_id', perfil.tenant_id)
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  if (tipo) query = query.eq('tipo', tipo)
  if (estado) query = query.eq('estado', estado)
  if (comunidad_id) query = query.eq('comunidad_id', comunidad_id)
  if (q) query = query.textSearch('texto_ocr', q, { config: 'spanish' })

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data, count, page, limit })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: perfil } = await supabase.from('perfiles').select('tenant_id').eq('id', user.id).single()
  if (!perfil?.tenant_id) return NextResponse.json({ error: 'No tenant' }, { status: 403 })

  const body = await request.json()
  const { storage_path, nombre_original, nombre_display, comunidad_id, tamano_bytes } = body

  const { data, error } = await supabase.from('documentos').insert({
    tenant_id: perfil.tenant_id,
    storage_path,
    nombre_original,
    nombre_display: nombre_display || nombre_original,
    comunidad_id: comunidad_id || null,
    tamano_bytes: tamano_bytes || 0,
    subido_por: user.id,
    estado: 'pendiente_ocr',
    tipo: 'otro',
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({
    tenant_id: perfil.tenant_id,
    perfil_id: user.id,
    accion: 'upload',
    entidad_tipo: 'documento',
    entidad_id: data.id,
  })

  return NextResponse.json({ data }, { status: 201 })
}
