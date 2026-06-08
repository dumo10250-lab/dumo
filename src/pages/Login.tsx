import { Moon, Sun } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import logoDumo from '../assets/logo-dumo-login.png'
import { cn } from '../lib/utils'

export function Login() {
  const { isAuthenticated, isLoading, login } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    const result = await login(email, password)

    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    navigate('/', { replace: true })
  }

  if (isLoading || isAuthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#e4e5e8] dark:bg-slate-950">
        <p className="text-sm text-slate-600 dark:text-slate-400">Carregando…</p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative flex min-h-dvh flex-col overflow-hidden',
        'bg-[#e4e5e8]',
        'dark:bg-slate-950',
      )}
    >
      <div className="relative z-10 flex justify-end p-4 sm:p-5">
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/90 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-white dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? (
            <Sun className="size-4 shrink-0" aria-hidden />
          ) : (
            <Moon className="size-4 shrink-0" aria-hidden />
          )}
          {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        </button>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-16 pt-2 sm:px-6">
        <div
          className={cn(
            'w-full max-w-md rounded-[1.75rem] border p-8 shadow-lg sm:p-10',
            'border-slate-300/60 bg-white shadow-slate-900/8',
            'dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/40',
          )}
        >
          <div className="flex flex-col items-center text-center">
            <div
              className={cn(
                'w-full max-w-[min(100%,22rem)] rounded-2xl px-5 py-5',
                'bg-[#e6e7ea] ring-1 ring-inset ring-slate-400/25',
                'dark:bg-slate-800/90 dark:ring-slate-600/40',
              )}
            >
              <img
                src={logoDumo}
                alt="DUMO Incorporadora"
                width={640}
                height={200}
                className="mx-auto h-auto w-full select-none object-contain"
                decoding="async"
              />
            </div>
            <div className="mt-8 h-px w-16 rounded-full bg-slate-300/90 dark:bg-slate-600" />
            <p className="mt-8 text-pretty text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Controle de despesas de construção em um só lugar. Entre com seu
              usuário e senha.
            </p>

            <form className="mt-8 w-full space-y-4 text-left" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  E-mail
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-navy-500 dark:focus:ring-navy-500/20"
                  placeholder="seu@email.com"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Senha
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-navy-500 dark:focus:ring-navy-500/20"
                  placeholder="••••••••"
                />
              </div>

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                >
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-gradient-to-r from-navy-800 to-navy-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-navy-900/20 transition hover:from-navy-700 hover:to-navy-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:from-navy-600 dark:to-navy-700 dark:hover:from-navy-500 dark:hover:to-navy-600"
              >
                {submitting ? 'Entrando…' : 'Entrar'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
