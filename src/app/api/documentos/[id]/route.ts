import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: doc, error } = await supabase.from('documentos').select('storage_path, tenant_id').eq('id', id).single()
  if (error || !doc) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: signed } = await supabase.storage.from('documentos').createSignedUrl(doc.storage_path, 3600)

  await supabase.from('audit_log').insert({
    tenant_id: doc.tenant_id,
    perfil_id: user.id,
    accion: 'view',
    entidad_tipo: 'documento',
    entidad_id: id,
  })

  return NextResponse.json({ signed_url: signed?.signedUrl })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const allowed = ['tipo', 'comunidad_id', 'nombre_display', 'fecha_vencimiento', 'fecha_documento']
  const updates = Object.fromEntries(Object.entries(body).filter(([k]) => allowed.includes(k)))

  const { data, error } = await supabase.from('documentos').update(updates).eq('id', id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: doc } = await supabase.from('documentos').select('storage_path, tenant_id').eq('id', id).single()
  if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await supabase.storage.from('documentos').remove([doc.storage_path])
  const { error } = await supabase.from('documentos').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({
    tenant_id: doc.tenant_id,
    perfil_id: user.id,
    accion: 'delete',
    entidad_tipo: 'documento',
    entidad_id: id,
  })

  return NextResponse.json({ success: true })
}