import { useState } from 'react'
import { BookOpen, CheckCircle, XCircle, ChevronRight, Award, RefreshCw, Shield } from 'lucide-react'

interface Question { q: string; options: string[]; answer: number; explanation: string }
interface Module { id: string; title: string; titleJa: string; icon: string; color: string; description: string; questions: Question[] }

const MODULES: Module[] = [
  {
    id: 'ore-ore', title: 'Ore-Ore Scam Detection', titleJa: 'オレオレ詐欺', icon: '📞', color: '#EF4444',
    description: 'Learn to identify the most common phone scam targeting elderly in Japan — ¥50 billion in annual losses.',
    questions: [
      {
        q: 'You receive a call: "It\'s me, your son! I had an accident and need ¥500,000 immediately for settlement." What do you do?',
        options: ['Transfer money immediately as requested', 'Hang up and call your son directly on his known number', 'Ask for the caller\'s bank account number first', 'Transfer half the amount to be safe'],
        answer: 1,
        explanation: 'Always verify by calling the person directly on their known number. Scammers rely on panic and urgency. Never transfer money based on a single unexpected call.'
      },
      {
        q: 'A caller claiming to be from the police says you owe back taxes and will be arrested unless you pay now via convenience store gift cards. This is:',
        options: ['Legitimate — government agencies use this method', 'A scam — government never demands gift card payment', 'Possibly real if they know your address', 'Real if they provide a badge number'],
        answer: 1,
        explanation: 'Japanese government agencies NEVER request payment via gift cards, convenience stores, or cryptocurrency. This is a classic "impersonation scam" (なりすまし詐欺).'
      },
      {
        q: 'Which of these is a red flag for an ore-ore scam?',
        options: ['The caller knows your name', 'Extreme urgency to transfer money within the hour', 'They call during business hours', 'They speak politely'],
        answer: 1,
        explanation: 'Urgency and pressure to act immediately are the biggest red flags. Scammers don\'t give you time to think or verify. Legitimate urgent matters can wait 10 minutes for you to make a verification call.'
      },
    ]
  },
  {
    id: 'phishing', title: 'Phishing Email Detection', titleJa: 'フィッシング詐欺', icon: '🎣', color: '#F97316',
    description: 'Spot fake emails impersonating Amazon, Rakuten, banks, and government agencies.',
    questions: [
      {
        q: 'You receive an email: "Your Amazon account is SUSPENDED. Click here to restore: amazon-account-verify.xyz". What is suspicious?',
        options: ['The word SUSPENDED is capitalized', 'The domain is amazon-account-verify.xyz, not amazon.co.jp', 'Amazon uses .xyz domains for security', 'Nothing — this looks legitimate'],
        answer: 1,
        explanation: 'Legitimate Amazon emails come from @amazon.co.jp domains only. Any variation like "amazon-verify", "amazon-secure", or different TLDs (.xyz, .top, .online) are phishing sites.'
      },
      {
        q: 'What should you check FIRST when receiving an urgent email asking you to "verify your account"?',
        options: ['Click the link and check if the website looks real', 'Check the sender\'s full email domain', 'Reply to the email asking if it\'s real', 'Forward it to friends to ask their opinion'],
        answer: 1,
        explanation: 'Always check the full sender email domain (not just the display name). "Amazon Support <noreply@amazn-secure.top>" — the display name says Amazon but the actual domain reveals the scam.'
      },
      {
        q: 'A URL in an email shows "bit.ly/amazon-verify-jp" — this is:',
        options: ['Safe — bit.ly is trusted', 'Suspicious — shortened URLs hide the real destination', 'Safe — it mentions Amazon and Japan', 'Only check if you didn\'t request the email'],
        answer: 1,
        explanation: 'URL shorteners hide the real destination. Phishers use bit.ly, tinyurl, and others to disguise malicious URLs. Never click shortened links in unexpected emails.'
      },
    ]
  },
  {
    id: 'aml', title: 'Money Laundering Red Flags', titleJa: 'マネーロンダリング', icon: '💴', color: '#8B5CF6',
    description: 'Understand AML (Anti-Money Laundering) patterns for JAFIC compliance and financial sector roles.',
    questions: [
      {
        q: 'A new client requests 10 cash transactions of ¥990,000 each instead of one ¥9,900,000 transaction. This is called:',
        options: ['Efficient banking', 'Structuring (smurfing) — a money laundering technique', 'Normal business practice', 'Tax optimization'],
        answer: 1,
        explanation: 'This is called "structuring" or "smurfing" — deliberately breaking large transactions into smaller amounts to avoid reporting thresholds (¥1,000,000 in Japan). This is illegal under the Act on Prevention of Transfer of Criminal Proceeds.'
      },
      {
        q: 'Which of these is a Suspicious Transaction Report (STR) trigger under Japanese law?',
        options: ['A customer deposits ¥500,000', 'A customer refuses to provide ID for a large transaction', 'A business accepts card payments', 'A customer asks about interest rates'],
        answer: 1,
        explanation: 'Under Japan\'s Act on Prevention of Transfer of Criminal Proceeds, financial institutions must file STRs when customers refuse identification or when transactions lack clear economic rationale. Report to JAFIC (Japan Financial Intelligence Centre).'
      },
      {
        q: 'A shell company with no clear business purpose frequently moves money through multiple jurisdictions and offshore accounts. This suggests:',
        options: ['International business expansion', 'Money laundering through layering', 'Tax-efficient corporate structure only', 'Normal real estate investment'],
        answer: 1,
        explanation: 'Layering is the second stage of money laundering — moving funds through complex transactions to obscure the trail. Multiple jurisdictions, shell companies, and offshore accounts (especially tax havens) are classic red flags.'
      },
    ]
  },
  {
    id: 'radicalization', title: 'Online Radicalization Prevention', titleJa: '過激化防止', icon: '🛡️', color: '#BC002D',
    description: 'Recognize radicalization tactics online and protect youth from extremist recruitment.',
    questions: [
      {
        q: 'A teenager starts spending hours on a forum where users say their nation is being "invaded" and only violent action can "save" it. What is happening?',
        options: ['Normal political interest — teenagers should be political', 'Classic online radicalization — in-group/out-group narrative building', 'Healthy civic engagement', 'Nothing concerning — free speech'],
        answer: 1,
        explanation: 'This shows early-stage radicalization: "us vs them" narratives, victimhood framing, and the suggestion that violence is the only solution. Early intervention includes open conversation, trusted adults, and counter-narrative education.'
      },
      {
        q: 'What is a common online recruitment tactic used by extremist groups targeting young people?',
        options: ['Sharing academic research and balanced views', '"Love bombing" — offering strong community, identity, and belonging to isolated individuals', 'Encouraging critical thinking and questioning', 'Directing users to government resources'],
        answer: 1,
        explanation: '"Love bombing" is a manipulation tactic: make the recruit feel special, valued, and understood. Extremist groups exploit loneliness and identity crises. Counter-strategies include building strong offline communities and belonging.'
      },
      {
        q: 'Someone online insists that a religious or ethnic group is responsible for all societal problems and that "something must be done." This is:',
        options: ['A valid political opinion', 'Classic dehumanization rhetoric — a precursor to radicalization and violence', 'Just venting frustration', 'Protected free speech that should be amplified'],
        answer: 1,
        explanation: 'Scapegoating entire groups is a core radicalization technique. It moves from grievance → blame → dehumanization → call to action. Report to platform moderators and in Japan, to the National Police Agency\'s counter-terrorism hotline.'
      },
    ]
  },
]

function QuizModule({ mod, onBack }: { mod: Module; onBack: () => void }) {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(mod.questions.length).fill(null))

  const q = mod.questions[current]
  const isAnswered = selected !== null

  const handleSelect = (idx: number) => {
    if (isAnswered) return
    setSelected(idx)
    const newAnswers = [...answers]
    newAnswers[current] = idx
    setAnswers(newAnswers)
    if (idx === q.answer) setScore(s => s + 1)
  }

  const handleNext = () => {
    if (current < mod.questions.length - 1) {
      setCurrent(c => c + 1)
      setSelected(null)
    } else {
      setDone(true)
    }
  }

  const handleReset = () => {
    setCurrent(0); setSelected(null); setScore(0); setDone(false)
    setAnswers(new Array(mod.questions.length).fill(null))
  }

  const pct = Math.round((score / mod.questions.length) * 100)

  if (done) return (
    <div className="fade-in-up max-w-xl mx-auto text-center">
      <div className="card p-8">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: pct >= 67 ? 'rgba(34,197,94,0.15)' : 'rgba(188,0,45,0.15)' }}>
          <Award size={28} style={{ color: pct >= 67 ? '#22C55E' : 'var(--accent-red)' }} />
        </div>
        <h3 className="font-display font-bold text-2xl mb-1" style={{ color: 'var(--text-primary)' }}>{score}/{mod.questions.length}</h3>
        <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
          {pct === 100 ? '🎉 Perfect score! Expert level.' : pct >= 67 ? '✅ Good — you understand the basics.' : '⚠️ Review recommended. Threats are evolving.'}
        </p>
        <div className="h-2 rounded-full overflow-hidden mb-6" style={{ background: 'var(--bg-secondary)' }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: pct >= 67 ? '#22C55E' : 'var(--accent-red)' }} />
        </div>
        <div className="flex gap-2 justify-center">
          <button className="btn-primary" onClick={handleReset}><RefreshCw size={14} />Retry</button>
          <button onClick={onBack} className="px-4 py-2 rounded-lg text-sm" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>All Modules</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="fade-in-up max-w-2xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-xs mb-4 transition-colors"
        style={{ color: 'var(--text-secondary)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'white'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
        ← Back to modules
      </button>
      <div className="flex items-center gap-3 mb-5">
        <span className="text-2xl">{mod.icon}</span>
        <div>
          <div className="font-display font-bold" style={{ color: 'var(--text-primary)' }}>{mod.title}</div>
          <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{mod.titleJa} · Question {current + 1}/{mod.questions.length}</div>
        </div>
      </div>
      {/* Progress */}
      <div className="h-1 rounded-full overflow-hidden mb-5" style={{ background: 'var(--bg-card)' }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${((current + (isAnswered ? 1 : 0)) / mod.questions.length) * 100}%`, background: mod.color }} />
      </div>
      <div className="card p-5 mb-4">
        <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-primary)' }}>{q.q}</p>
      </div>
      <div className="flex flex-col gap-2 mb-4">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.answer
          const isSelected = i === selected
          let bg = 'var(--bg-card)', border = 'var(--border)', color = 'var(--text-primary)'
          if (isAnswered) {
            if (isCorrect) { bg = 'rgba(34,197,94,0.1)'; border = 'rgba(34,197,94,0.4)'; color = '#22C55E' }
            else if (isSelected && !isCorrect) { bg = 'rgba(239,68,68,0.1)'; border = 'rgba(239,68,68,0.4)'; color = '#EF4444' }
          } else if (isSelected) { bg = 'var(--bg-card-hover)'; border = 'var(--accent-red)' }
          return (
            <button key={i} onClick={() => handleSelect(i)} disabled={isAnswered}
              className="text-left p-4 rounded-lg text-sm transition-all flex items-start gap-3"
              style={{ background: bg, border: `1px solid ${border}`, color }}>
              <div className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 text-xs font-mono mt-0.5"
                style={{ borderColor: isAnswered && isCorrect ? '#22C55E' : isAnswered && isSelected ? '#EF4444' : 'var(--border)' }}>
                {isAnswered ? (isCorrect ? <CheckCircle size={14} /> : isSelected ? <XCircle size={14} /> : String.fromCharCode(65+i)) : String.fromCharCode(65+i)}
              </div>
              {opt}
            </button>
          )
        })}
      </div>
      {isAnswered && (
        <div className="card p-4 mb-4 fade-in-up" style={{ borderColor: selected === q.answer ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)' }}>
          <div className="flex gap-2 items-start text-sm">
            {selected === q.answer ? <CheckCircle size={16} className="shrink-0 mt-0.5" style={{ color: '#22C55E' }} /> : <XCircle size={16} className="shrink-0 mt-0.5" style={{ color: '#EF4444' }} />}
            <p style={{ color: 'var(--text-primary)' }}>{q.explanation}</p>
          </div>
        </div>
      )}
      {isAnswered && (
        <button className="btn-primary w-full justify-center" onClick={handleNext}>
          {current < mod.questions.length - 1 ? <>Next Question <ChevronRight size={14} /></> : 'See Results'}
        </button>
      )}
    </div>
  )
}

export default function Awareness() {
  const [activeModule, setActiveModule] = useState<Module | null>(null)

  if (activeModule) return (
    <div className="p-6"><QuizModule mod={activeModule} onBack={() => setActiveModule(null)} /></div>
  )

  return (
    <div className="p-6 fade-in-up">
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <BookOpen size={20} style={{ color: 'var(--accent-red)' }} /> Cyber Awareness Training
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Interactive modules based on real Japan cybercrime patterns · NISC-aligned content
        </p>
      </div>

      {/* Stats bar */}
      <div className="card p-4 mb-6 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Shield size={16} style={{ color: 'var(--accent-red)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{MODULES.length} Training Modules</span>
        </div>
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {MODULES.reduce((a, m) => a + m.questions.length, 0)} Quiz Questions
        </div>
        <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
          🇯🇵 NISC-aligned · JAFIC AML · Counter-radicalization
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MODULES.map(mod => (
          <button key={mod.id} onClick={() => setActiveModule(mod)}
            className="card p-5 text-left group transition-all hover:-translate-y-0.5"
            style={{ cursor: 'pointer' }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{mod.icon}</span>
                <div>
                  <div className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{mod.title}</div>
                  <div className="text-xs font-mono mt-0.5" style={{ color: mod.color }}>{mod.titleJa}</div>
                </div>
              </div>
              <ChevronRight size={16} className="mt-1 transition-transform group-hover:translate-x-1" style={{ color: 'var(--text-secondary)' }} />
            </div>
            <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>{mod.description}</p>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ background: `${mod.color}20`, color: mod.color, border: `1px solid ${mod.color}40` }}>
                {mod.questions.length} questions
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Resources */}
      <div className="card p-5 mt-6">
        <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>🇯🇵 Japanese Cybersecurity Resources</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {[
            { name: 'NISC', desc: 'National center of Incident readiness and Strategy for Cybersecurity', url: 'https://www.nisc.go.jp' },
            { name: 'IPA', desc: 'Information-technology Promotion Agency — malware & vulnerability reports', url: 'https://www.ipa.go.jp' },
            { name: 'JPCERT/CC', desc: 'Japan Computer Emergency Response Team', url: 'https://www.jpcert.or.jp' },
            { name: 'JC3', desc: 'Japan Cybercrime Control Center', url: 'https://www.jc3.or.jp' },
            { name: 'JAFIC', desc: 'Japan Financial Intelligence Centre — AML reporting', url: 'https://www.npa.go.jp/sosikihanzai/jafic' },
            { name: 'Hotline 188', desc: 'Consumer Affairs Agency — scam & fraud reports', url: 'tel:188' },
          ].map(r => (
            <a key={r.name} href={r.url} target="_blank" rel="noreferrer"
              className="p-3 rounded-lg transition-colors"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-red)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div className="font-semibold mb-0.5" style={{ color: 'var(--accent-red)' }}>{r.name}</div>
              <div style={{ color: 'var(--text-secondary)' }}>{r.desc}</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
