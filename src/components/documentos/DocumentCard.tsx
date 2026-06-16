'use client'

import { FileText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge, TipoBadge } from '@/components/shared/StatusBadge'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Documento } from '@/types/app'

interface Props {
  documento: Documento
  onClick: () => void
}

export function DocumentCard({ documento: doc, onClick }: Props) {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-900 text-sm line-clamp-2">{doc.nombre_display}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 mb-2">
          <TipoBadge tipo={doc.tipo} />
          <StatusBadge estado={doc.estado} />
        </div>
        {doc.comunidades && (
          <p className="text-xs text-slate-400 truncate">{doc.comunidades.nombre}</p>
        )}
        <p className="text-xs text-slate-400 mt-1">
          {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true, locale: es })}
        </p>
      </CardContent>
    </Card>
  )
}
