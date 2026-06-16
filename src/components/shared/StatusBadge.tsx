import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'
import type { EstadoDocumento, TipoDocumento } from '@/types/app'

const estadoConfig: Record<EstadoDocumento, { label: string; className: string; spinner?: boolean }> = {
  pendiente_ocr:    { label: 'Pendiente OCR',  className: 'bg-slate-100 text-slate-700' },
  procesando:       { label: 'Procesando',     className: 'bg-blue-100 text-blue-700', spinner: true },
  clasificado:      { label: 'Clasificado',    className: 'bg-indigo-100 text-indigo-700' },
  revision_manual:  { label: 'Revisión manual',className: 'bg-yellow-100 text-yellow-700' },
  completado:       { label: 'Completado',     className: 'bg-green-100 text-green-700' },
  error:            { label: 'Error',          className: 'bg-red-100 text-red-700' },
}

const tipoConfig: Record<TipoDocumento, { label: string; className: string }> = {
  acta:          { label: 'Acta',          className: 'bg-purple-100 text-purple-700' },
  factura:       { label: 'Factura',       className: 'bg-green-100 text-green-700' },
  contrato:      { label: 'Contrato',      className: 'bg-blue-100 text-blue-700' },
  seguro:        { label: 'Seguro',        className: 'bg-teal-100 text-teal-700' },
  incidencia:    { label: 'Incidencia',    className: 'bg-red-100 text-red-700' },
  certificado:   { label: 'Certificado',   className: 'bg-orange-100 text-orange-700' },
  comunicacion:  { label: 'Comunicación',  className: 'bg-cyan-100 text-cyan-700' },
  otro:          { label: 'Otro',          className: 'bg-slate-100 text-slate-700' },
}

export function StatusBadge({ estado }: { estado: EstadoDocumento }) {
  const { label, className, spinner } = estadoConfig[estado]
  return (
    <Badge className={`${className} flex items-center gap-1 border-0`}>
      {spinner && <Loader2 className="w-3 h-3 animate-spin" />}
      {label}
    </Badge>
  )
}

export function TipoBadge({ tipo }: { tipo: TipoDocumento }) {
  const { label, className } = tipoConfig[tipo]
  return <Badge className={`${className} border-0`}>{label}</Badge>
}
