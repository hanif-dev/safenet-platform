import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Scanner from './pages/Scanner'
import Reports from './pages/Reports'
import Awareness from './pages/Awareness'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>Authenticating…</div>
    </div>
  )
  return user ? <>{children}</> : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={
        <PrivateRoute>
          <Layout><Dashboard /></Layout>
        </PrivateRoute>
      } />
      <Route path="/scanner" element={
        <PrivateRoute>
          <Layout><Scanner /></Layout>
        </PrivateRoute>
      } />
      <Route path="/reports" element={
        <PrivateRoute>
          <Layout><Reports /></Layout>
        </PrivateRoute>
      } />
      <Route path="/awareness" element={
        <PrivateRoute>
          <Layout><Awareness /></Layout>
        </PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#141C2F', color: '#E8EDF5', border: '1px solid rgba(255,255,255,0.07)', fontSize: '13px' },
            success: { iconTheme: { primary: '#22C55E', secondary: '#141C2F' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#141C2F' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
