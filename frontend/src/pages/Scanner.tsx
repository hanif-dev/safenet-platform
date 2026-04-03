import { useState } from 'react'
import { ScanLine, Link, FileText, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { scanUrl, scanText } from '../api/client'
import { ThreatBadge, CategoryBadge } from '../components/StatCard'
import toast from 'react-hot-toast'

type ScanMode = 'url' | 'text'
type ScanResult = {
  scan_type: string; input_data: string; threat_level: string; threat_category: string
  confidence_score: number; indicators: string[]; explanation: string; recommendations: string[]
}

const DEMO_EXAMPLES = {
  url: [
    { label: 'Phishing URL', value: 'http://amaz0n-login.xyz/account/verify?session=fake123' },
    { label: 'Safe URL', value: 'https://www.amazon.co.jp' },
    { label: 'Suspicious TLD', value: 'https://japan-post-delivery-confirm.top/tracking' },
  ],
  text: [
    { label: 'Ore-Ore Scam (JP)', value: 'オレオレ詐欺: 息子です、交通事故を起こしました。示談のために今すぐ100万円を口座に振り込んでください。' },
    { label: 'Money Laundering', value: 'We need to transfer funds through offshore accounts in a tax haven. No questions asked, fully anonymous and untraceable transactions.' },
    { label: 'Radicalization', value: 'Join us brothers, it is your duty to fight. Holy war against the infidels is required of every true believer.' },
    { label: 'Safe Text', value: '会議は明日午後3時からです。レポートを持参してください。よろしくお願いします。' },
  ]
}

function ResultCard({ result }: { result: ScanResult }) {
  const [showDetails, setShowDetails] = useState(false)
  const isThreat = result.threat_level !== 'safe'

  return (
    <div className={`card fade-in-up overflow-hidden ${result.threat_level === 'critical' ? 'critical-pulse' : ''}`}
      style={{ borderColor: isThreat ? (result.threat_level === 'critical' ? 'rgba(220,38,38,0.5)' : 'rgba(188,0,45,0.3)') : 'rgba(34,197,94,0.25)' }}>
      {/* Top bar */}
      <div className="px-5 py-4 flex items-center justify-between gap-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          {isThreat
            ? <AlertTriangle size={18} style={{ color: result.threat_level === 'critical' ? '#DC2626' : '#EF4444' }} />
            : <CheckCircle size={18} style={{ color: '#22C55E' }} />
          }
          <div>
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Scan Result</div>
            <div className="text-xs font-mono truncate max-w-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{result.input_data}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <CategoryBadge category={result.threat_category} />
          <ThreatBadge level={result.threat_level as any} />
        </div>
      </div>

      {/* Confidence bar */}
      <div className="px-5 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex justify-between text-xs mb-1.5">
          <span style={{ color: 'var(--text-secondary)' }}>Detection Confidence</span>
          <span className="font-mono" style={{ color: 'var(--text-primary)' }}>{Math.round(result.confidence_score * 100)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${result.confidence_score * 100}%`,
              background: result.threat_level === 'safe' ? '#22C55E' : result.threat_level === 'critical' ? '#DC2626' : '#EF4444'
            }} />
        </div>
      </div>

      {/* Explanation */}
      <div className="px-5 py-3">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{result.explanation}</p>
      </div>

      {/* Toggle details */}
      <button
        className="w-full px-5 py-2 flex items-center gap-2 text-xs transition-colors"
        style={{ color: 'var(--text-secondary)', borderTop: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
        onClick={() => setShowDetails(s => !s)}
      >
        {showDetails ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {showDetails ? 'Hide' : 'Show'} indicators & recommendations
      </button>

      {showDetails && (
        <div className="px-5 pb-4 pt-3 grid grid-cols-1 md:grid-cols-2 gap-4 fade-in-up">
          {/* Indicators */}
          {result.indicators.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--text-secondary)' }}>Threat Indicators</div>
              <ul className="flex flex-col gap-1.5">
                {result.indicators.map((ind, i) => (
                  <li key={i} className="flex gap-2 items-start text-xs font-mono" style={{ color: '#EF4444' }}>
                    <span className="mt-0.5 shrink-0">▸</span>{ind}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* Recommendations */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--text-secondary)' }}>Recommendations</div>
            <ul className="flex flex-col gap-1.5">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2 items-start text-xs" style={{ color: 'var(--text-primary)' }}>
                  <span className="mt-0.5 shrink-0" style={{ color: '#22C55E' }}>✓</span>{rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Scanner() {
  const [mode, setMode] = useState<ScanMode>('url')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)

  const handleScan = async () => {
    if (!input.trim()) return toast.error('Please enter a URL or text to scan')
    setLoading(true)
    setResult(null)
    try {
      const res = mode === 'url' ? await scanUrl(input.trim()) : await scanText(input.trim())
      setResult(res)
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? 'Scan failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-3xl fade-in-up">
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <ScanLine size={20} style={{ color: 'var(--accent-red)' }} /> Threat Scanner
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Analyze URLs and text messages for scams, phishing, AML, and radicalization threats
        </p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-1 mb-4 p-1 rounded-lg w-fit" style={{ background: 'var(--bg-card)' }}>
        {(['url', 'text'] as ScanMode[]).map(m => (
          <button key={m} onClick={() => { setMode(m); setInput(''); setResult(null) }}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all"
            style={{
              background: mode === m ? 'var(--accent-red)' : 'transparent',
              color: mode === m ? 'white' : 'var(--text-secondary)'
            }}>
            {m === 'url' ? <Link size={14} /> : <FileText size={14} />}
            {m.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="card p-5 mb-4">
        {mode === 'url' ? (
          <input className="input-dark" placeholder="https://suspicious-site.xyz/login" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleScan()} />
        ) : (
          <textarea className="input-dark resize-none" rows={5}
            placeholder="Paste suspicious message, email, or SMS text here…&#10;&#10;例: オレオレ詐欺のメッセージ、フィッシングメール、過激派コンテンツなど"
            value={input} onChange={e => setInput(e.target.value)} />
        )}
        <button className="btn-primary mt-3" onClick={handleScan} disabled={loading || !input.trim()}>
          {loading ? <><Loader2 size={14} className="animate-spin" /> Scanning…</> : <><ScanLine size={14} /> Scan Now</>}
        </button>
      </div>

      {/* Examples */}
      <div className="mb-6">
        <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Quick examples:</div>
        <div className="flex flex-wrap gap-2">
          {DEMO_EXAMPLES[mode].map(ex => (
            <button key={ex.label} onClick={() => { setInput(ex.value); setResult(null) }}
              className="text-xs px-3 py-1.5 rounded-md transition-colors"
              style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-red)'; e.currentTarget.style.color = 'white' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)' }}>
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading animation */}
      {loading && (
        <div className="card p-8 text-center fade-in-up">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-2 animate-spin" style={{ borderColor: 'transparent', borderTopColor: 'var(--accent-red)' }} />
            <ScanLine size={24} className="absolute inset-0 m-auto" style={{ color: 'var(--accent-red)' }} />
          </div>
          <div className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>Analyzing threat patterns…</div>
        </div>
      )}

      {/* Result */}
      {result && !loading && <ResultCard result={result} />}
    </div>
  )
}
