'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useComunidades } from '@/hooks/useComunidades'
import { Search, X } from 'lucide-react'

const tipos = ['acta', 'factura', 'contrato', 'seguro', 'incidencia', 'certificado', 'comunicacion', 'otro']
const estados = ['pendiente_ocr', 'procesando', 'clasificado', 'revision_manual', 'completado', 'error']
const estadoLabels: Record<string, string> = {
  pendiente_ocr: 'Pendiente OCR', procesando: 'Procesando', clasificado: 'Clasificado',
  revision_manual: 'Revisión manual', completado: 'Completado', error: 'Error',
}

export function DocumentFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { comunidades } = useComunidades()

  const update = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    params.delete('page')
    router.push(`?${params.toString()}`)
  }, [router, searchParams])

  const clear = () => router.push('?')

  const hasFilters = ['tipo', 'estado', 'comunidad_id', 'q'].some(k => searchParams.get(k))

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Buscar documentos..."
          className="pl-9 w-64"
          defaultValue={searchParams.get('q') ?? ''}
          onChange={e => update('q', e.target.value)}
        />
      </div>

      <select
        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        value={searchParams.get('comunidad_id') ?? ''}
        onChange={e => update('comunidad_id', e.target.value)}
      >
        <option value="">Todas las comunidades</option>
        {comunidades.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
      </select>

      <select
        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        value={searchParams.get('tipo') ?? ''}
        onChange={e => update('tipo', e.target.value)}
      >
        <option value="">Todos los tipos</option>
        {tipos.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
      </select>

      <select
        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        value={searchParams.get('estado') ?? ''}
        onChange={e => update('estado', e.target.value)}
      >
        <option value="">Todos los estados</option>
        {estados.map(e => <option key={e} value={e}>{estadoLabels[e]}</option>)}
      </select>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clear} className="text-slate-500">
          <X className="w-4 h-4 mr-1" /> Limpiar
        </Button>
      )}
    </div>
  )
}
