'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Building2, FileText, Search, Users, Settings, LogOut, Building,
} from 'lucide-react'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from '@/components/ui/sidebar'
import { useAuth } from '@/hooks/useAuth'
import { RoleBadge } from '@/components/shared/RoleBadge'
import type { UserRole } from '@/types/app'

const navItems = [
  { label: 'Inicio',        href: '/',              icon: LayoutDashboard, roles: null },
  { label: 'Comunidades',   href: '/comunidades',   icon: Building2,       roles: null },
  { label: 'Documentos',    href: '/documentos',    icon: FileText,        roles: null },
  { label: 'Búsqueda',      href: '/busqueda',      icon: Search,          roles: null },
  { label: 'Usuarios',      href: '/usuarios',      icon: Users,           roles: ['superadmin', 'admin_fincas'] as UserRole[] },
  { label: 'Configuración', href: '/configuracion', icon: Settings,        roles: null },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { perfil, signOut } = useAuth()

  const visibleItems = navItems.filter(item =>
    !item.roles || (perfil?.rol && item.roles.includes(perfil.rol))
  )

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-2">
          <Building className="w-7 h-7 text-blue-600" />
          <span className="font-bold text-lg text-slate-900">DocFincas</span>
        </div>
        {perfil?.tenants && (
          <p className="text-xs text-slate-500 mt-1 truncate">{perfil.tenants.nombre}</p>
        )}
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarMenu>
          {visibleItems.map(item => {
            const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  isActive={isActive}
                  render={<Link href={item.href} />}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        {perfil && (
          <div className="mb-3">
            <p className="text-sm font-medium text-slate-900 truncate">
              {perfil.nombre ?? perfil.email}
            </p>
            <div className="mt-1">
              <RoleBadge rol={perfil.rol} />
            </div>
          </div>
        )}
        <button
          onClick={signOut}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </SidebarFooter>
    </Sidebar>
  )
}
