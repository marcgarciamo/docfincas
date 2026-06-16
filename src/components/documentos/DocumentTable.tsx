'use client'

import { useState } from 'react'
import { FileText, Eye, Download, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge, TipoBadge } from '@/components/shared/StatusBadge'
import { DocumentViewer } from './DocumentViewer'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Documento } from '@/types/app'

interface Props {
  documentos: Documento[]
  total: number
  page: number
  onPageChange: (p: number) => void
  onDelete: (id: string) => void
  onRefetch: () => void
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentTable({ documentos, total, page, onPageChange, onDelete, onRefetch }: Props) {
  const [viewDoc, setViewDoc] = useState<Documento | null>(null)
  const limit = 20
  const totalPages = Math.ceil(total / limit)

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este documento?')) return
    await fetch(`/api/documentos/${id}`, { method: 'DELETE' })
    onDelete(id)
    onRefetch()
  }

  const handleDownload = async (doc: Documento) => {
    const res = await fetch(`/api/documentos/${doc.id}`)
    const { signed_url } = await res.json()
    if (signed_url) window.open(signed_url, '_blank')
  }

  return (
    <>
      <div className="rounded-lg border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50">
              <th className="text-left px-4 py-3 text-slate-500 font-medium">Nombre</th>
              <th className="text-left px-4 py-3 text-slate-500 font-medium hidden md:table-cell">Comunidad</th>
              <th className="text-left px-4 py-3 text-slate-500 font-medium hidden sm:table-cell">Tipo</th>
              <th className="text-left px-4 py-3 text-slate-500 font-medium">Estado</th>
              <th className="text-left px-4 py-3 text-slate-500 font-medium hidden lg:table-cell">Tamaño</th>
              <th className="text-left px-4 py-3 text-slate-500 font-medium hidden lg:table-cell">Fecha</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {documentos.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                  No hay documentos que coincidan con los filtros
                </td>
              </tr>
            ) : documentos.map(doc => (
              <tr key={doc.id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <button
                    onClick={() => setViewDoc(doc)}
                    className="flex items-center gap-2 text-left hover:text-blue-600"
                  >
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-medium truncate max-w-[180px]">{doc.nombre_display}</span>
                  </button>
                </td>
                <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                  {doc.comunidades?.nombre ?? <span className="text-slate-300">Sin asignar</span>}
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <TipoBadge tipo={doc.tipo} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge estado={doc.estado} />
                </td>
                <td className="px-4 py-3 text-slate-400 hidden lg:table-cell">
                  {formatBytes(doc.tamano_bytes)}
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs hidden lg:table-cell">
                  {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true, locale: es })}
                </td>
                <td className="px-4 py-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-7 items-center justify-center rounded-md px-2 text-sm hover:bg-muted">
                      •••
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setViewDoc(doc)}>
                        <Eye className="w-4 h-4 mr-2" /> Ver
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDownload(doc)}>
                        <Download className="w-4 h-4 mr-2" /> Descargar
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Pencil className="w-4 h-4 mr-2" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(doc.id)} className="text-red-600">
                        <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-500 mt-4">
          <span>Mostrando {(page - 1) * limit + 1}–{Math.min(page * limit, total)} de {total}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {viewDoc && <DocumentViewer documento={viewDoc} onClose={() => setViewDoc(null)} />}
    </>
  )
}
