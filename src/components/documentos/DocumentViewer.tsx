'use client'

import { useEffect, useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { StatusBadge, TipoBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Download, X } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Documento } from '@/types/app'

interface Props {
  documento: Documento
  onClose: () => void
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentViewer({ documento: doc, onClose }: Props) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const isPdf = doc.nombre_original.toLowerCase().endsWith('.pdf')

  useEffect(() => {
    fetch(`/api/documentos/${doc.id}`)
      .then(r => r.json())
      .then(({ signed_url }) => setSignedUrl(signed_url))
  }, [doc.id])

  const handleDownload = () => { if (signedUrl) window.open(signedUrl, '_blank') }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-full h-[90vh] p-0 flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h2 className="font-semibold text-slate-900 truncate max-w-md">{doc.nombre_display}</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1" /> Descargar
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Visor */}
          <div className="flex-1 bg-slate-100 flex items-center justify-center overflow-hidden">
            {!signedUrl ? (
              <div className="text-slate-400 text-sm">Cargando...</div>
            ) : isPdf ? (
              <iframe src={signedUrl} className="w-full h-full border-0" title={doc.nombre_display} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={signedUrl} alt={doc.nombre_display} className="max-h-full max-w-full object-contain" />
            )}
          </div>

          {/* Metadatos */}
          <div className="w-72 border-l overflow-y-auto p-4 space-y-4">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Información</h3>
              <dl className="space-y-2 text-sm">
                <div><dt className="text-slate-400">Tipo</dt><dd><TipoBadge tipo={doc.tipo} /></dd></div>
                <div><dt className="text-slate-400">Estado</dt><dd><StatusBadge estado={doc.estado} /></dd></div>
                <div><dt className="text-slate-400">Tamaño</dt><dd className="text-slate-900">{formatBytes(doc.tamano_bytes)}</dd></div>
                {doc.paginas && <div><dt className="text-slate-400">Páginas</dt><dd className="text-slate-900">{doc.paginas}</dd></div>}
                <div><dt className="text-slate-400">Subido</dt><dd className="text-slate-900">{formatDistanceToNow(new Date(doc.created_at), { addSuffix: true, locale: es })}</dd></div>
                {doc.comunidades && <div><dt className="text-slate-400">Comunidad</dt><dd className="text-slate-900">{doc.comunidades.nombre}</dd></div>}
              </dl>
            </div>

            {doc.metadatos_ia && Object.keys(doc.metadatos_ia).length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Metadatos IA</h3>
                <dl className="space-y-1 text-sm">
                  {Object.entries(doc.metadatos_ia).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-slate-400 capitalize">{k.replace(/_/g, ' ')}</dt>
                      <dd className="text-slate-900">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {doc.texto_ocr && (
              <details className="space-y-2">
                <summary className="text-xs font-semibold text-slate-500 uppercase tracking-wide cursor-pointer">
                  Texto OCR
                </summary>
                <p className="text-xs text-slate-600 whitespace-pre-wrap mt-2 max-h-48 overflow-y-auto">{doc.texto_ocr}</p>
              </details>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
