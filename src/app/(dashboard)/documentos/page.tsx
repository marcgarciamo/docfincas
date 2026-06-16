'use client'

import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { DocumentTable } from '@/components/documentos/DocumentTable'
import { DocumentCard } from '@/components/documentos/DocumentCard'
import { DocumentFilters } from '@/components/documentos/DocumentFilters'
import { DocumentViewer } from '@/components/documentos/DocumentViewer'
import { UploadZone } from '@/components/documentos/UploadZone'
import { useDocumentos } from '@/hooks/useDocumentos'
import { LayoutList, LayoutGrid, Upload } from 'lucide-react'
import { Suspense } from 'react'
import type { Documento, TipoDocumento, EstadoDocumento } from '@/types/app'

function DocumentosContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [view, setView] = useState<'table' | 'grid'>('table')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [viewDoc, setViewDoc] = useState<Documento | null>(null)

  const page = parseInt(searchParams.get('page') || '1')
  const filtros = {
    tipo: (searchParams.get('tipo') ?? undefined) as TipoDocumento | undefined,
    estado: (searchParams.get('estado') ?? undefined) as EstadoDocumento | undefined,
    comunidad_id: searchParams.get('comunidad_id') ?? undefined,
    q: searchParams.get('q') ?? undefined,
    page,
  }

  const { documentos, loading, total, refetch } = useDocumentos(filtros)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Documentos</h1>
          {!loading && <p className="text-slate-500 text-sm mt-0.5">{total} documento{total !== 1 ? 's' : ''}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Button variant={view === 'table' ? 'default' : 'outline'} size="sm" onClick={() => setView('table')}>
            <LayoutList className="w-4 h-4" />
          </Button>
          <Button variant={view === 'grid' ? 'default' : 'outline'} size="sm" onClick={() => setView('grid')}>
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button onClick={() => setUploadOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Upload className="w-4 h-4 mr-2" /> Subir documentos
          </Button>
        </div>
      </div>

      <DocumentFilters />

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Cargando...</div>
      ) : view === 'table' ? (
        <DocumentTable
          documentos={documentos}
          total={total}
          page={page}
          onPageChange={p => {
            const params = new URLSearchParams(searchParams.toString())
            params.set('page', String(p))
            router.push(`?${params.toString()}`)
          }}
          onDelete={refetch}
          onRefetch={refetch}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documentos.map(doc => (
            <DocumentCard key={doc.id} documento={doc} onClick={() => setViewDoc(doc)} />
          ))}
        </div>
      )}

      <UploadZone open={uploadOpen} onClose={() => setUploadOpen(false)} onUploaded={refetch} />
      {viewDoc && <DocumentViewer documento={viewDoc} onClose={() => setViewDoc(null)} />}
    </div>
  )
}

export default function DocumentosPage() {
  return <Suspense><DocumentosContent /></Suspense>
}
