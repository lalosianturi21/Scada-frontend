import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail, Moon, Sun } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SamopiLogo } from '@/components/ui/SamopiLogo'
import { DEMO_ACCOUNT, useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

export function LoginPage() {
  const navigate = useNavigate()
  const login = useScadaStore((s) => s.login)
  const theme = useScadaStore((s) => s.theme)
  const toggleTheme = useScadaStore((s) => s.toggleTheme)
  const isLight = theme === 'light'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(theme)
  }, [theme])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const ok = login(email, password)
    if (ok) {
      navigate('/', { replace: true })
    } else {
      setError('Invalid credentials. Please check your email and password.')
    }
  }

  const fillDemo = () => {
    setEmail(DEMO_ACCOUNT.email)
    setPassword(DEMO_ACCOUNT.password)
    setError('')
  }

  return (
    <div className="scada-ambient-bg relative flex min-h-screen w-full items-center justify-center p-3 sm:p-6">
      {/* Subtle Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to White Mode'}
        className="glass-pill fixed right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:border-[#20D6C5]/40"
      >
        {isLight ? (
          <Moon className="h-4 w-4 text-[#20D6C5]" />
        ) : (
          <Sun className="h-4 w-4 text-[#FFAD32]" />
        )}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="glass-shell w-full max-w-[400px] rounded-[28px] p-7 sm:p-8"
      >
        {/* Minimal Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <SamopiLogo showSubtitle />
          <p className="mt-2.5 text-xs text-[#7E8C98]">Palm Oil Mill SCADA · Sign in</p>
        </div>

        {/* Clean Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B9C4CE]">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E8C98]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@samopi.io"
                className={cn(
                  'h-10 w-full rounded-xl border pl-10 pr-3.5 text-xs focus:border-[#20D6C5]/70 focus:outline-none',
                  isLight
                    ? 'border-slate-200 bg-white/80 text-slate-900 placeholder-slate-400'
                    : 'border-white/10 bg-white/[0.04] text-[#F4F7FA] placeholder-[#7E8C98]'
                )}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B9C4CE]">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E8C98]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={cn(
                  'h-10 w-full rounded-xl border pl-10 pr-10 text-xs focus:border-[#20D6C5]/70 focus:outline-none',
                  isLight
                    ? 'border-slate-200 bg-white/80 text-slate-900 placeholder-slate-400'
                    : 'border-white/10 bg-white/[0.04] text-[#F4F7FA] placeholder-[#7E8C98]'
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E8C98] hover:text-[#F4F7FA]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-[#FF653F]/30 bg-[#FF653F]/10 px-3 py-2 text-[11px] text-[#FF653F]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className={cn(
              'mt-1 h-10 w-full rounded-full text-xs font-semibold transition-opacity hover:opacity-90',
              isLight ? 'bg-[#0F172A] text-white' : 'bg-[#F4F7FA] text-[#0B1118]'
            )}
          >
            Sign in
          </button>
        </form>

        {/* Quiet Demo Account Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-[11px] text-[#7E8C98]">
          <span>
            {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
          </span>
          <button
            type="button"
            onClick={fillDemo}
            className="font-medium text-[#20D6C5] hover:underline"
          >
            Use demo
          </button>
        </div>
      </motion.div>
    </div>
  )
}
