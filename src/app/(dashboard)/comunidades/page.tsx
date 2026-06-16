'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ComunidadCard } from '@/components/comunidades/ComunidadCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { useComunidades } from '@/hooks/useComunidades'
import { Building2, Plus } from 'lucide-react'
import type { Comunidad } from '@/types/app'

const schema = z.object({
  nombre: z.string().min(1, 'Nombre requerido'),
  direccion: z.string().optional(),
  ciudad: z.string().optional(),
  codigo_postal: z.string().optional(),
  cif: z.string().optional(),
  num_viviendas: z.coerce.number().optional(),
})

type FormData = z.infer<typeof schema>

export default function ComunidadesPage() {
  const { comunidades, loading, refetch } = useComunidades()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Comunidad | null>(null)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  })

  const openCreate = () => { setEditing(null); reset({}); setOpen(true) }
  const openEdit = (c: Comunidad) => { setEditing(c); reset(c); setOpen(true) }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onSubmit = async (data: any) => {
    const method = editing ? 'PATCH' : 'POST'
    const url = editing ? `/api/comunidades` : '/api/comunidades'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    setOpen(false)
    refetch()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Comunidades</h1>
          {!loading && <p className="text-slate-500 text-sm mt-0.5">{comunidades.length} comunidad{comunidades.length !== 1 ? 'es' : ''}</p>}
        </div>
        <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" /> Nueva comunidad
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Cargando...</div>
      ) : comunidades.length === 0 ? (
        <EmptyState
          icon={Building2}
          titulo="Sin comunidades"
          descripcion="Crea tu primera comunidad para empezar a gestionar documentos"
          accion={{ label: 'Nueva comunidad', onClick: openCreate }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {comunidades.map(c => (
            <ComunidadCard key={c.id} comunidad={c as Comunidad & { documentos?: [{ count: number }] }} onEdit={() => openEdit(c)} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar comunidad' : 'Nueva comunidad'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="space-y-1">
              <Label>Nombre *</Label>
              <Input {...register('nombre')} placeholder="Edif. Los Pinos" />
              {errors.nombre && <p className="text-red-500 text-xs">{errors.nombre.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Dirección</Label>
              <Input {...register('direccion')} placeholder="Calle Mayor, 1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Ciudad</Label>
                <Input {...register('ciudad')} placeholder="Barcelona" />
              </div>
              <div className="space-y-1">
                <Label>Código postal</Label>
                <Input {...register('codigo_postal')} placeholder="08001" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>CIF</Label>
                <Input {...register('cif')} placeholder="H12345678" />
              </div>
              <div className="space-y-1">
                <Label>Nº viviendas</Label>
                <Input {...register('num_viviendas')} type="number" placeholder="24" />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
                {isSubmitting ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear comunidad'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
