'use client'

import { useState, useEffect } from 'react'
import type { Documento, DocumentosFiltros } from '@/types/app'

export function useDocumentos(filtros: DocumentosFiltros) {
  const [documentos, setDocumentos] = useState<Documento[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)

  const fetchDocumentos = () => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filtros).forEach(([k, v]) => { if (v) params.set(k, String(v)) })
    fetch(`/api/documentos?${params}`)
      .then(r => r.json())
      .then(({ data, count }) => {
        setDocumentos(data ?? [])
        setTotal(count ?? 0)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(fetchDocumentos, [JSON.stringify(filtros)])

  return { documentos, loading, total, refetch: fetchDocumentos }
}
