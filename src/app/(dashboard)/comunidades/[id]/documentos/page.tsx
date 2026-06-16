'use client'

import { Suspense } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { useDocumentos } from '@/hooks/useDocumentos'
import { DocumentTable } from '@/components/documentos/DocumentTable'
import { UploadZone } from '@/components/documentos/UploadZone'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Upload } from 'lucide-react'
import type { TipoDocumento, EstadoDocumento } from '@/types/app'

function ComunidadDocumentosContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const comunidadId = params.id as string
  const [uploadOpen, setUploadOpen] = useState(false)

  const page = parseInt(searchParams.get('page') || '1')
  const filtros = {
    comunidad_id: comunidadId,
    tipo: searchParams.get('tipo') as TipoDocumento | undefined,
    estado: searchParams.get('estado') as EstadoDocumento | undefined,
    page,
  }

  const { documentos, loading, total, refetch } = useDocumentos(filtros)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Documentos</h1>
        <Button onClick={() => setUploadOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          <Upload className="w-4 h-4 mr-2" /> Subir documentos
        </Button>
      </div>
      {loading ? (
        <p className="text-slate-400 text-sm">Cargando...</p>
      ) : (
        <DocumentTable
          documentos={documentos}
          total={total}
          page={page}
          onPageChange={p => {
            const ps = new URLSearchParams(searchParams.toString())
            ps.set('page', String(p))
            router.push('?' + ps.toString())
          }}
          onDelete={refetch}
          onRefetch={refetch}
        />
      )}
      <UploadZone open={uploadOpen} onClose={() => setUploadOpen(false)} onUploaded={refetch} />
    </div>
  )
}

export default function ComunidadDocumentosPage() {
  return <Suspense><ComunidadDocumentosContent /></Suspense>
}