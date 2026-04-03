export type ThreatLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical'

export function ThreatBadge({ level }: { level: ThreatLevel }) {
  const labels: Record<ThreatLevel, string> = {
    safe: 'SAFE', low: 'LOW', medium: 'MEDIUM', high: 'HIGH', critical: 'CRITICAL'
  }
  return (
    <span className={`badge-${level} px-2 py-0.5 rounded text-xs font-mono font-semibold uppercase ${level === 'critical' ? 'critical-pulse' : ''}`}>
      {labels[level] ?? level.toUpperCase()}
    </span>
  )
}

export function CategoryBadge({ category }: { category: string }) {
  const colors: Record<string, string> = {
    scam: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
    phishing: 'text-red-400 bg-red-400/10 border-red-400/30',
    money_laundering: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    radicalization: 'text-rose-400 bg-rose-400/10 border-rose-400/30',
    malware: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    fraud: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    safe: 'text-green-400 bg-green-400/10 border-green-400/30',
  }
  const labels: Record<string, string> = {
    money_laundering: 'MONEY LAUNDERING',
    radicalization: 'RADICALIZATION',
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold uppercase border ${colors[category] ?? 'text-gray-400 bg-gray-400/10 border-gray-400/30'}`}>
      {labels[category] ?? category.toUpperCase()}
    </span>
  )
}

export function StatCard({
  label, value, icon, sub, color = 'red'
}: {
  label: string; value: string | number; icon: React.ReactNode; sub?: string; color?: string
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</div>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `rgba(188,0,45,0.15)` }}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{sub}</div>}
    </div>
  )
}
