'use client'

import { useComunidades } from '@/hooks/useComunidades'

interface Props {
  value: string
  onChange: (id: string) => void
  className?: string
}

export function ComunidadSelector({ value, onChange, className }: Props) {
  const { comunidades, loading } = useComunidades()

  return (
    <select
      className={`h-9 rounded-md border border-input bg-background px-3 text-sm ${className ?? ''}`}
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={loading}
    >
      <option value="">Selecciona comunidad</option>
      {comunidades.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
    </select>
  )
}
