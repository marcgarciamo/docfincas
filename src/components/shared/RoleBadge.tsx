import { Badge } from '@/components/ui/badge'
import type { UserRole } from '@/types/app'

const config: Record<UserRole, { label: string; className: string }> = {
  superadmin:   { label: 'Superadmin',    className: 'bg-purple-100 text-purple-700' },
  admin_fincas: { label: 'Admin Fincas',  className: 'bg-blue-100 text-blue-700' },
  empleado:     { label: 'Empleado',      className: 'bg-slate-100 text-slate-700' },
  propietario:  { label: 'Propietario',   className: 'bg-green-100 text-green-700' },
  proveedor:    { label: 'Proveedor',     className: 'bg-orange-100 text-orange-700' },
}

export function RoleBadge({ rol }: { rol: UserRole }) {
  const { label, className } = config[rol]
  return <Badge className={`${className} border-0`}>{label}</Badge>
}
