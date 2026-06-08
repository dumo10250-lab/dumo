import {
  Building2,
  HardHat,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { cn } from '../../lib/utils'
import { OBRA_IDS, OBRA_LABEL, OBRA_ROUTE_SLUG } from '../../types/obras'

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
    isActive
      ? 'bg-navy-800 text-white dark:bg-navy-600'
      : 'text-slate-600 hover:bg-navy-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  )

export function AppShell() {
  const { logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
    setSidebarOpen(false)
  }

  return (
    <div className="flex min-h-dvh">
      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-navy-900/40 md:hidden dark:bg-black/50"
          aria-label="Fechar menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-navy-100 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900',
          'md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-navy-100 px-4 py-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-white dark:bg-navy-600">
              <Building2 className="size-5" aria-hidden />
            </div>
            <div className="min-w-0 text-left">
              <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Incorporadora
              </p>
              <p className="truncate text-sm font-bold text-navy-900 dark:text-slate-100">
                DUMO
              </p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-500 hover:bg-navy-50 md:hidden dark:hover:bg-slate-800"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          <NavLink
            to="/"
            end
            className={navClass}
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard className="size-4 shrink-0 opacity-90" />
            Dashboard principal
          </NavLink>

          <p className="px-3 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Obras
          </p>
          {OBRA_IDS.map((id) => (
            <NavLink
              key={id}
              to={`/obra/${OBRA_ROUTE_SLUG[id]}`}
              className={navClass}
              onClick={() => setSidebarOpen(false)}
            >
              <HardHat className="size-4 shrink-0 opacity-90" />
              {OBRA_LABEL[id]}
            </NavLink>
          ))}

          <NavLink
            to="/despesas"
            className={navClass}
            onClick={() => setSidebarOpen(false)}
          >
            <ListOrdered className="size-4 shrink-0 opacity-90" />
            Despesas
          </NavLink>
        </nav>

        <div className="space-y-2 border-t border-navy-100 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-navy-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {theme === 'dark' ? (
              <Sun className="size-4 shrink-0" aria-hidden />
            ) : (
              <Moon className="size-4 shrink-0" aria-hidden />
            )}
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="size-4 shrink-0" aria-hidden />
            Sair
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-1 flex-col md:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-navy-100 bg-navy-50/95 px-3 py-3 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-navy-900 hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800"
            aria-label="Abrir menu"
          >
            <Menu className="size-6" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Incorporadora DUMO
            </p>
          </div>
        </header>

        <main className="min-h-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
