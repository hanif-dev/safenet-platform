import { NavLink, useNavigate } from 'react-router-dom'
import { Shield, LayoutDashboard, ScanLine, FileWarning, BookOpen, LogOut, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/scanner', icon: ScanLine, label: 'Threat Scanner' },
  { to: '/reports', icon: FileWarning, label: 'Incident Reports' },
  { to: '/awareness', icon: BookOpen, label: 'Cyber Awareness' },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside className="w-60 flex flex-col shrink-0 border-r" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        {/* Logo */}
        <div className="px-5 py-5 border-b flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-red)' }}>
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <div className="font-display font-700 text-sm leading-tight" style={{ color: 'var(--text-primary)' }}>SafeNet</div>
            <div className="text-xs font-mono" style={{ color: 'var(--accent-red)' }}>日本 JAPAN</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'text-white'
                    : 'hover:text-white'
                }`
              }
              style={({ isActive }) => ({
                background: isActive ? 'rgba(188,0,45,0.15)' : 'transparent',
                color: isActive ? 'white' : 'var(--text-secondary)',
                borderLeft: isActive ? '2px solid var(--accent-red)' : '2px solid transparent',
              })}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1" style={{ background: 'var(--bg-card)' }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'rgba(188,0,45,0.2)', color: 'var(--accent-red)' }}>
              {user?.full_name?.[0] ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.full_name}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{user?.role}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#EF4444')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
