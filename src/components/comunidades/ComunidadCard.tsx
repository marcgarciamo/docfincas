import Link from 'next/link'
import { Building2, FileText, Home, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Comunidad } from '@/types/app'

interface Props {
  comunidad: Comunidad & { documentos?: [{ count: number }] }
  onEdit: () => void
}

export function ComunidadCard({ comunidad: c, onEdit }: Props) {
  const docCount = c.documentos?.[0]?.count ?? 0

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <Button variant="ghost" size="sm" onClick={onEdit} className="text-slate-400 hover:text-slate-600">
            Editar
          </Button>
        </div>

        <h3 className="font-semibold text-slate-900 mb-1">{c.nombre}</h3>
        {c.direccion && <p className="text-sm text-slate-500 truncate">{c.direccion}</p>}
        {c.ciudad && <p className="text-xs text-slate-400">{c.ciudad} {c.codigo_postal}</p>}

        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {docCount} doc.</span>
          {c.num_viviendas && <span className="flex items-center gap-1"><Home className="w-3.5 h-3.5" /> {c.num_viviendas} viv.</span>}
        </div>

        <Link href={`/comunidades/${c.id}/documentos`} className="mt-4 flex items-center gap-1 text-sm text-blue-600 hover:underline">
          Ver documentos <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </CardContent>
    </Card>
  )
}
