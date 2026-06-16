import { z } from 'zod'

export const documentoSchema = z.object({
  nombre_display: z.string().min(1),
  tipo: z.enum(['acta', 'factura', 'contrato', 'seguro', 'incidencia', 'certificado', 'comunicacion', 'otro']),
  comunidad_id: z.string().uuid().optional(),
  fecha_documento: z.string().optional(),
  fecha_vencimiento: z.string().optional(),
})

export type DocumentoForm = z.infer<typeof documentoSchema>
