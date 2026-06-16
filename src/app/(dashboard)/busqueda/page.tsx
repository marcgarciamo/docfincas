'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { DocumentTable } from '@/components/documentos/DocumentTable'
import { useDocumentos } from '@/hooks/useDocumentos'
import { Search } from 'lucide-react'

export default function BusquedaPage() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const { documentos, loading, total, refetch } = useDocumentos({ q: submitted, page: 1 })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(query)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Búsqueda</h1>
        <p className="text-slate-500 text-sm mt-1">Busca en el contenido OCR de todos tus documentos</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Buscar en documentos..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Buscar</Button>
      </form>

      {submitted && (
        <div>
          {loading ? (
            <p className="text-slate-400 text-sm">Buscando...</p>
          ) : (
            <>
              <p className="text-sm text-slate-500 mb-4">{total} resultado{total !== 1 ? 's' : ''} para "{submitted}"</p>
              <DocumentTable
                documentos={documentos}
                total={total}
                page={1}
                onPageChange={() => {}}
                onDelete={refetch}
                onRefetch={refetch}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}
