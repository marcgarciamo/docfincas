import { z } from 'zod'

export const comunidadSchema = z.object({
  nombre: z.string().min(1, 'Nombre requerido'),
  direccion: z.string().optional(),
  ciudad: z.string().optional(),
  codigo_postal: z.string().optional(),
  cif: z.string().optional(),
  num_viviendas: z.coerce.number().optional(),
})

export type ComunidadForm = z.infer<typeof comunidadSchema>
