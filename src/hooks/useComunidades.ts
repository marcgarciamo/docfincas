'use client'

import { useState, useEffect } from 'react'
import type { Comunidad } from '@/types/app'

export function useComunidades() {
  const [comunidades, setComunidades] = useState<Comunidad[]>([])
  const [loading, setLoading] = useState(true)

  const fetch_ = () => {
    setLoading(true)
    fetch('/api/comunidades')
      .then(r => r.json())
      .then(({ data }) => { setComunidades(data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(fetch_, [])

  return { comunidades, loading, refetch: fetch_ }
}
