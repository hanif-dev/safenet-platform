import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, AlertTriangle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) return
    setLoading(true)
    try {
      await login(username, password)
      toast.success('Welcome back')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}>
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 40px,rgba(188,0,45,0.5) 40px,rgba(188,0,45,0.5) 41px),repeating-linear-gradient(90deg,transparent,transparent 40px,rgba(188,0,45,0.5) 40px,rgba(188,0,45,0.5) 41px)'
        }} />
        {/* Scan line */}
        <div className="absolute inset-x-0 h-16 scan-line pointer-events-none" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-red)' }}>
              <Shield size={22} className="text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>SafeNet Japan</div>
              <div className="text-xs font-mono" style={{ color: 'var(--accent-red)' }}>セーフネット・ジャパン</div>
            </div>
          </div>

          <h1 className="font-display font-bold text-4xl leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
            Digital Resilience<br />
            <span style={{ color: 'var(--accent-red)' }}>Platform</span>
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            AI-powered threat intelligence for scam detection, phishing analysis,
            anti-radicalization monitoring, and financial crime prevention.
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-3">
          {[
            ['Scam Detection', 'オレオレ詐欺 & fraud patterns'],
            ['Phishing Analysis', 'URL & domain intelligence'],
            ['Financial Crime', 'AML pattern recognition'],
            ['Radicalization', 'Extremism content flagging'],
          ].map(([title, sub]) => (
            <div key={title} className="card p-4">
              <div className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>{title}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm fade-in-up">
          <div className="mb-8">
            <h2 className="font-display font-bold text-2xl mb-1" style={{ color: 'var(--text-primary)' }}>Sign in</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Access the analyst portal</p>
          </div>

          {/* Demo credentials */}
          <div className="mb-6 p-3 rounded-lg flex gap-3 items-start text-xs" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)' }}>
            <AlertTriangle size={14} className="mt-0.5 shrink-0" style={{ color: '#3B82F6' }} />
            <div style={{ color: '#93C5FD' }}>
              Demo: <strong>analyst1</strong> / <strong>Analyst2024!</strong><br />
              Admin: <strong>admin</strong> / <strong>SafeNet2024!</strong>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Username</label>
              <input
                className="input-dark"
                placeholder="analyst1"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
              <div className="relative">
                <input
                  className="input-dark pr-10"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-secondary)' }}
                  onClick={() => setShowPw(p => !p)}>
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full justify-center mt-1" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
