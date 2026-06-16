import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')
  if (!q) return NextResponse.json({ data: [] })

  const { data: perfil } = await supabase.from('perfiles').select('tenant_id').eq('id', user.id).single()
  if (!perfil?.tenant_id) return NextResponse.json({ error: 'No tenant' }, { status: 403 })

  const { data, error } = await supabase
    .from('documentos')
    .select('*, comunidades(nombre)')
    .eq('tenant_id', perfil.tenant_id)
    .textSearch('texto_ocr', q, { config: 'spanish' })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}
