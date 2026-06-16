'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { Perfil } from '@/types/app'

export function useAuth() {
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchPerfil = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from('perfiles')
          .select('*, tenants(*)')
          .eq('id', user.id)
          .single()
        setPerfil(data)
      } else {
        setPerfil(null)
      }
      setLoading(false)
    }

    fetchPerfil()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchPerfil()
    })

    return () => subscription.unsubscribe()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return { perfil, loading, signOut }
}
