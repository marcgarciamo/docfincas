'use client'

import { Bell } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { BreadcrumbNav } from './BreadcrumbNav'
import { useAuth } from '@/hooks/useAuth'

export function Header() {
  const { perfil, signOut } = useAuth()

  const initials = perfil?.nombre
    ? perfil.nombre.slice(0, 2).toUpperCase()
    : perfil?.email?.slice(0, 2).toUpperCase() ?? '??'

  return (
    <header className="h-14 border-b bg-white flex items-center px-4 gap-4">
      <SidebarTrigger />
      <div className="flex-1">
        <BreadcrumbNav />
      </div>
      <div className="flex items-center gap-3">
        <button className="relative text-slate-500 hover:text-slate-900">
          <Bell className="w-5 h-5" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-3 py-2 text-sm">
              <p className="font-medium text-slate-900 truncate">{perfil?.nombre ?? 'Usuario'}</p>
              <p className="text-slate-500 text-xs truncate">{perfil?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => window.location.href = '/configuracion'}>
              Perfil
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} className="text-red-600">
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
