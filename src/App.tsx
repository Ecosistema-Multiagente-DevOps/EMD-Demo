import { useEffect, type ReactNode } from 'react'
import { RouterProvider, useRouter } from '@/routing/router'
import { StoreProvider, useStore, type Role } from '@/store'
import { UIProvider, useUI } from './components/ui'
import { AppLayout, PublicLayout, homeFor } from './components/layouts'
import { Contact, Home, Invite, License, NotFound, PlansPage, SiteMap, Unauthorized } from './pages/public'
import { About, HowItWorks } from './pages/about'
import { Forgot, Login, Register } from './pages/auth'
import { Characterization, Dashboard, Diagnosis, HistoryPage, Wizard } from './pages/app1'
import { Advisory, Organization, Plan, Profile } from './pages/app2'
import { Stack } from './pages/stack'
import { Knowledge, Rag, SysPanel, UsersPage } from './pages/admin'

const PUBLIC: Record<string, () => ReactNode> = { '/': Home, '/about': About, '/como-funciona': HowItWorks, '/contacto': Contact, '/planes': PlansPage, '/licencia': License, '/mapa-del-sitio': SiteMap }
const AUTH: Record<string, () => ReactNode> = { '/login': Login, '/register': Register, '/forgot-password': Forgot }
const ORG: Record<string, () => ReactNode> = {
  '/app/dashboard': Dashboard, '/app/caracterizacion': Characterization, '/app/caracterizacion/evaluar': Wizard, '/app/diagnostico': Diagnosis,
  '/app/asesoramiento': Advisory, '/app/plan-mejora': Plan, '/app/stack': Stack, '/app/historial': HistoryPage, '/app/organizacion': Organization,
}
const SYS: Record<string, () => ReactNode> = { '/admin/panel': SysPanel, '/admin/usuarios': UsersPage, '/admin/conocimiento': Knowledge, '/admin/rag': Rag }

function Routes() {
  const { path, navigate } = useRouter()
  const { user, role } = useStore()
  const { toast } = useUI()
  const protectedPath = path.startsWith('/app') || path.startsWith('/admin')
  const needLogin = protectedPath && !user
  const wrongArea = !!user && ((role === 'sysadmin' && path.startsWith('/app') && path !== '/app/perfil') || path === '/app' || path === '/admin')
  useEffect(() => {
    if (needLogin) { navigate('/login', true); toast('info', 'Inicie sesión para continuar', 'Esa sección requiere una cuenta.') }
    else if (wrongArea) navigate(homeFor(role as Role), true)
  }, [needLogin, wrongArea, role, navigate, toast])

  if (needLogin || wrongArea) return null
  if (path.startsWith('/invite/')) return <Invite />
  if (PUBLIC[path]) { const P = PUBLIC[path]; return <PublicLayout><P /></PublicLayout> }
  if (AUTH[path]) { const A = AUTH[path]; return <A /> }
  if (path === '/app/perfil') return <AppLayout><Profile /></AppLayout>
  if (ORG[path]) { const P = ORG[path]; return <AppLayout>{role === 'sysadmin' ? <Unauthorized /> : <P />}</AppLayout> }
  if (SYS[path]) { const P = SYS[path]; return <AppLayout>{role === 'sysadmin' ? <P /> : <Unauthorized />}</AppLayout> }
  return <PublicLayout><NotFound /></PublicLayout>
}

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <UIProvider>
          <a href="#contenido" className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition focus:translate-y-0">Saltar al contenido</a>
          <Routes />
        </UIProvider>
      </StoreProvider>
    </RouterProvider>
  )
}
