import { useEffect, useState } from 'react'
import { getDashboardStats } from '../api/client'
import { Shield, AlertTriangle, FileWarning, CheckCircle, TrendingUp, Activity } from 'lucide-react'
import { StatCard, ThreatBadge, CategoryBadge } from '../components/StatCard'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useAuth } from '../hooks/useAuth'

const PIE_COLORS = ['#BC002D','#EF4444','#F97316','#EAB308','#22C55E','#8B5CF6','#3B82F6']

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>Loading intelligence data…</div>
    </div>
  )

  const pieData = Object.entries(stats?.threat_breakdown ?? {}).map(([name, value]) => ({ name, value: value as number }))

  return (
    <div className="p-6 fade-in-up">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
          Threat Intelligence Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Welcome back, {user?.full_name} · Real-time threat overview
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Scans"
          value={stats?.total_scans ?? 0}
          icon={<Activity size={16} style={{ color: 'var(--accent-red)' }} />}
          sub="All time"
        />
        <StatCard
          label="Threats Detected"
          value={stats?.threats_detected ?? 0}
          icon={<AlertTriangle size={16} style={{ color: '#F97316' }} />}
          sub={stats?.total_scans ? `${Math.round((stats.threats_detected / stats.total_scans) * 100)}% of scans` : '—'}
        />
        <StatCard
          label="Open Incidents"
          value={stats?.open_incidents ?? 0}
          icon={<FileWarning size={16} style={{ color: '#EF4444' }} />}
          sub="Needs review"
        />
        <StatCard
          label="Resolved"
          value={stats?.resolved_incidents ?? 0}
          icon={<CheckCircle size={16} style={{ color: '#22C55E' }} />}
          sub="Incidents closed"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        {/* Trend chart */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: 'var(--accent-red)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Threat Trend (7 days)</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={stats?.threat_trend ?? []}>
              <defs>
                <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#BC002D" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#BC002D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7A8BA8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#7A8BA8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#141C2F', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#E8EDF5' }} itemStyle={{ color: '#BC002D' }} />
              <Area type="monotone" dataKey="threats" stroke="#BC002D" strokeWidth={2} fill="url(#threatGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category pie */}
        <div className="card p-5">
          <div className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>Threat Categories</div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={55} innerRadius={30}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#141C2F', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1.5 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{d.name}</span>
                    </div>
                    <span className="font-mono" style={{ color: 'var(--text-primary)' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-32 text-xs" style={{ color: 'var(--text-secondary)' }}>
              No scan data yet
            </div>
          )}
        </div>
      </div>

      {/* Recent scans */}
      <div className="card">
        <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
          <Shield size={14} style={{ color: 'var(--accent-red)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Recent Scans</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['#', 'Type', 'Input', 'Category', 'Threat Level', 'Confidence', 'Time'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-medium" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(stats?.recent_scans ?? []).length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center" style={{ color: 'var(--text-secondary)' }}>No scans yet. Use the Threat Scanner to analyze URLs and text.</td></tr>
              ) : (
                stats.recent_scans.map((s: any) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 font-mono" style={{ color: 'var(--text-secondary)' }}>#{s.id}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-xs uppercase font-mono" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>{s.scan_type}</span>
                    </td>
                    <td className="px-4 py-3 font-mono max-w-xs truncate" style={{ color: 'var(--text-primary)' }} title={s.input_data}>{s.input_data?.slice(0, 40)}{s.input_data?.length > 40 ? '…' : ''}</td>
                    <td className="px-4 py-3"><CategoryBadge category={s.threat_category} /></td>
                    <td className="px-4 py-3"><ThreatBadge level={s.threat_level} /></td>
                    <td className="px-4 py-3 font-mono" style={{ color: 'var(--text-secondary)' }}>{Math.round(s.confidence_score * 100)}%</td>
                    <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>{s.created_at ? new Date(s.created_at).toLocaleTimeString() : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
