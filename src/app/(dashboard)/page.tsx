import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { FileText, Clock, Building2, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge, TipoBadge } from '@/components/shared/StatusBadge'
import { formatDistanceToNow, differenceInDays } from 'date-fns'
import { es } from 'date-fns/locale'
import type { EstadoDocumento, TipoDocumento } from '@/types/app'

async function getDashboardData(tenantId: string) {
  const supabase = await createClient()
  const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  const [totalRes, pendingRes, comunidadesRes, recentRes, vencimientosRes] = await Promise.all([
    supabase.from('documentos').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
    supabase.from('documentos').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('estado', 'pendiente_ocr'),
    supabase.from('comunidades').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('activa', true),
    supabase.from('documentos').select('id, nombre_display, tipo, estado, tamano_bytes, created_at, comunidades(nombre)').eq('tenant_id', tenantId).order('created_at', { ascending: false }).limit(8),
    supabase.from('documentos').select('id, nombre_display, fecha_vencimiento, comunidades(nombre)').eq('tenant_id', tenantId).not('fecha_vencimiento', 'is', null).lte('fecha_vencimiento', in30Days).gte('fecha_vencimiento', new Date().toISOString()).order('fecha_vencimiento', { ascending: true }),
  ])
  return {
    total: totalRes.count ?? 0,
    pending: pendingRes.count ?? 0,
    comunidades: comunidadesRes.count ?? 0,
    vencimientosCount: vencimientosRes.data?.length ?? 0,
    recent: recentRes.data ?? [],
    vencimientos: vencimientosRes.data ?? [],
  }
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase.from('perfiles').select('tenant_id').eq('id', user.id).single()
  if (!perfil?.tenant_id) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        Tu cuenta aún no está asociada a ninguna administración. Contacta con el administrador.
      </div>
    )
  }

  const data = await getDashboardData(perfil.tenant_id)

  const kpis = [
    { label: 'Total documentos',      value: data.total,            icon: FileText,      color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'Pendientes OCR',        value: data.pending,          icon: Clock,         color: 'text-slate-600',  bg: 'bg-slate-50' },
    { label: 'Comunidades activas',   value: data.comunidades,      icon: Building2,     color: 'text-green-600',  bg: 'bg-green-50' },
    { label: 'Vencen en 30 días',     value: data.vencimientosCount, icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Resumen de tu actividad documental</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(kpi => (
          <Card key={kpi.label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{kpi.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{kpi.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Últimos documentos */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Últimos documentos</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {data.recent.length === 0 ? (
              <p className="text-center text-slate-400 py-8 text-sm">Sin documentos aún</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left px-4 py-2 text-slate-500 font-medium">Nombre</th>
                    <th className="text-left px-4 py-2 text-slate-500 font-medium hidden sm:table-cell">Tipo</th>
                    <th className="text-left px-4 py-2 text-slate-500 font-medium">Estado</th>
                    <th className="text-left px-4 py-2 text-slate-500 font-medium hidden md:table-cell">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.recent as unknown as Array<{
                    id: string
                    nombre_display: string
                    tipo: TipoDocumento
                    estado: EstadoDocumento
                    created_at: string
                    comunidades: { nombre: string } | null
                  }>).map(doc => (
                    <tr key={doc.id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 truncate max-w-[180px]">{doc.nombre_display}</p>
                        {doc.comunidades && <p className="text-xs text-slate-400">{doc.comunidades.nombre}</p>}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <TipoBadge tipo={doc.tipo} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge estado={doc.estado} />
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs hidden md:table-cell">
                        {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true, locale: es })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        {/* Vencimientos */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Vencimientos próximos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.vencimientos.length === 0 ? (
              <p className="text-center text-slate-400 py-4 text-sm">Sin vencimientos próximos</p>
            ) : (
              (data.vencimientos as unknown as Array<{
                id: string
                nombre_display: string
                fecha_vencimiento: string
                comunidades: { nombre: string } | null
              }>).map(doc => {
                const days = differenceInDays(new Date(doc.fecha_vencimiento), new Date())
                const color = days < 7 ? 'bg-red-500' : days < 15 ? 'bg-orange-400' : 'bg-yellow-400'
                return (
                  <div key={doc.id} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${color}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{doc.nombre_display}</p>
                      {doc.comunidades && <p className="text-xs text-slate-400">{doc.comunidades.nombre}</p>}
                      <p className="text-xs text-slate-500 mt-0.5">
                        {days === 0 ? 'Vence hoy' : `Vence en ${days} día${days !== 1 ? 's' : ''}`}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
