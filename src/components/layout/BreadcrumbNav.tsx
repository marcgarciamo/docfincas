'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

const segmentLabels: Record<string, string> = {
  comunidades:  'Comunidades',
  documentos:   'Documentos',
  busqueda:     'Búsqueda',
  usuarios:     'Usuarios',
  configuracion: 'Configuración',
}

export function BreadcrumbNav() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) return (
    <div className="flex items-center gap-1 text-sm text-slate-500">
      <Home className="w-4 h-4" />
      <span className="text-slate-900 font-medium">Inicio</span>
    </div>
  )

  return (
    <nav className="flex items-center gap-1 text-sm text-slate-500">
      <Link href="/" className="flex items-center hover:text-slate-900">
        <Home className="w-4 h-4" />
      </Link>
      {segments.map((seg, i) => {
        const href = '/' + segments.slice(0, i + 1).join('/')
        const isLast = i === segments.length - 1
        const label = segmentLabels[seg] ?? seg
        return (
          <span key={href} className="flex items-center gap-1">
            <ChevronRight className="w-3 h-3" />
            {isLast ? (
              <span className="text-slate-900 font-medium">{label}</span>
            ) : (
              <Link href={href} className="hover:text-slate-900">{label}</Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
