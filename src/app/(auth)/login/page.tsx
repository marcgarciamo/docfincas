'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Building2, Loader2 } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [magicSent, setMagicSent] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })
    if (error) {
      setError('Credenciales incorrectas. Verifica tu email y contraseña.')
      return
    }
    router.push('/')
    router.refresh()
  }

  const sendMagicLink = async () => {
    const email = getValues('email')
    if (!email) { setError('Introduce tu email primero'); return }
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) { setError(error.message); return }
    setMagicSent(true)
  }

  return (
    <div className="min-h-screen flex">
      {/* Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-950 flex-col items-center justify-center p-12 text-white">
        <div className="flex items-center gap-3 mb-8">
          <Building2 className="w-12 h-12 text-blue-400" />
          <span className="text-4xl font-bold">DocFincas</span>
        </div>
        <p className="text-slate-300 text-xl text-center max-w-sm leading-relaxed">
          Gestiona todos tus documentos de fincas desde un solo lugar
        </p>
        <div className="mt-12 grid grid-cols-2 gap-4 text-sm text-slate-400">
          {['OCR automático', 'Búsqueda inteligente', 'Control de acceso', 'Almacenamiento seguro'].map(f => (
            <div key={f} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-2 lg:hidden">
            <Building2 className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">DocFincas</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Iniciar sesión</h1>
          <p className="text-slate-500 text-sm mb-8">Accede a tu panel de administración</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@fincas.com"
                {...register('email')}
              />
              {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm">
                {error}
              </div>
            )}

            {magicSent && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-md p-3 text-sm">
                Revisa tu email — te hemos enviado un enlace de acceso.
              </div>
            )}

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Accediendo...</> : 'Iniciar sesión'}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={sendMagicLink}
              className="text-sm text-blue-600 hover:underline"
            >
              Acceder con enlace mágico por email
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
