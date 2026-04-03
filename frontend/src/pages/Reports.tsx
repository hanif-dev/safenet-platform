import { useState, useEffect } from 'react'
import { FileWarning, Plus, X, ChevronDown, Loader2, Filter } from 'lucide-react'
import { getReports, createReport, updateReport } from '../api/client'
import { ThreatBadge, CategoryBadge } from '../components/StatCard'
import toast from 'react-hot-toast'

const CATEGORIES = ['scam','phishing','money_laundering','radicalization','malware','fraud']
const LEVELS = ['low','medium','high','critical']
const STATUSES = ['open','investigating','resolved']

function StatusBadge({ status }: { status: string }) {
  const s: Record<string, string> = {
    open: 'text-red-400 bg-red-400/10 border-red-400/30',
    investigating: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    resolved: 'text-green-400 bg-green-400/10 border-green-400/30',
  }
  return <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold uppercase border ${s[status] ?? ''}`}>{status}</span>
}

function NewReportModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    title: '', description: '', threat_category: 'scam', threat_level: 'high',
    evidence: '', reporter_name: '', reporter_contact: '',
  })
  const [loading, setLoading] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.reporter_name || !form.reporter_contact) {
      toast.error('Please fill all required fields'); return
    }
    setLoading(true)
    try {
      await createReport(form)
      toast.success('Incident report submitted')
      onCreated()
      onClose()
    } catch { toast.error('Failed to submit report') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto fade-in-up">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <span className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>New Incident Report</span>
          <button onClick={onClose}><X size={16} style={{ color: 'var(--text-secondary)' }} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <Field label="Title *">
            <input className="input-dark" placeholder="Brief description of the incident" value={form.title} onChange={e => set('title', e.target.value)} />
          </Field>
          <Field label="Description *">
            <textarea className="input-dark resize-none" rows={3} placeholder="Detailed description of what happened…" value={form.description} onChange={e => set('description', e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <Select value={form.threat_category} onChange={v => set('threat_category', v)} options={CATEGORIES} />
            </Field>
            <Field label="Threat Level">
              <Select value={form.threat_level} onChange={v => set('threat_level', v)} options={LEVELS} />
            </Field>
          </div>
          <Field label="Evidence (URL, screenshot description, etc.)">
            <textarea className="input-dark resize-none" rows={2} placeholder="Paste suspicious URL, email header, or describe evidence…" value={form.evidence} onChange={e => set('evidence', e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Reporter Name *">
              <input className="input-dark" placeholder="Your name" value={form.reporter_name} onChange={e => set('reporter_name', e.target.value)} />
            </Field>
            <Field label="Contact *">
              <input className="input-dark" placeholder="Email or phone" value={form.reporter_contact} onChange={e => set('reporter_contact', e.target.value)} />
            </Field>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg text-sm transition-colors" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? <><Loader2 size={14} className="animate-spin" />Submitting…</> : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>
      {children}
    </div>
  )
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="relative">
      <select className="input-dark appearance-none pr-8 cursor-pointer" value={value} onChange={e => onChange(e.target.value)}
        style={{ background: 'var(--bg-secondary)' }}>
        {options.map(o => <option key={o} value={o}>{o.replace(/_/g, ' ').toUpperCase()}</option>)}
      </select>
      <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-secondary)' }} />
    </div>
  )
}

function ReportRow({ report, onUpdate }: { report: any; onUpdate: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [updating, setUpdating] = useState(false)

  const nextStatus: Record<string, string> = { open: 'investigating', investigating: 'resolved', resolved: 'open' }
  const nextLabel: Record<string, string> = { open: 'Start Investigation', investigating: 'Mark Resolved', resolved: 'Reopen' }

  const handleStatusChange = async () => {
    setUpdating(true)
    try {
      await updateReport(report.id, { status: nextStatus[report.status] })
      toast.success('Status updated')
      onUpdate()
    } catch { toast.error('Update failed') }
    finally { setUpdating(false) }
  }

  return (
    <>
      <tr className="cursor-pointer transition-colors hover:bg-white/[0.02]" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} onClick={() => setExpanded(e => !e)}>
        <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>#{report.id}</td>
        <td className="px-4 py-3 text-sm font-medium max-w-xs" style={{ color: 'var(--text-primary)' }}>
          <div className="truncate">{report.title}</div>
        </td>
        <td className="px-4 py-3"><CategoryBadge category={report.threat_category} /></td>
        <td className="px-4 py-3"><ThreatBadge level={report.threat_level} /></td>
        <td className="px-4 py-3"><StatusBadge status={report.status} /></td>
        <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{report.reporter_name}</td>
        <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{new Date(report.created_at).toLocaleDateString()}</td>
        <td className="px-4 py-3">
          <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} style={{ color: 'var(--text-secondary)' }} />
        </td>
      </tr>
      {expanded && (
        <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <td colSpan={8} className="px-5 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>DESCRIPTION</div>
                <div style={{ color: 'var(--text-primary)' }}>{report.description}</div>
              </div>
              {report.evidence && (
                <div>
                  <div className="font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>EVIDENCE</div>
                  <div className="font-mono" style={{ color: 'var(--text-primary)' }}>{report.evidence}</div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 mt-4">
              <button onClick={e => { e.stopPropagation(); handleStatusChange() }}
                className="btn-primary text-xs py-1.5 px-3" disabled={updating}>
                {updating ? <Loader2 size={12} className="animate-spin" /> : nextLabel[report.status]}
              </button>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {report.assigned_to ? `Assigned: ${report.assigned_to}` : 'Unassigned'}
              </span>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function Reports() {
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const load = () => {
    setLoading(true)
    getReports(filter === 'all' ? undefined : filter)
      .then(setReports)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  return (
    <div className="p-6 fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-xl flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <FileWarning size={20} style={{ color: 'var(--accent-red)' }} /> Incident Reports
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Track and manage cybercrime & fraud incidents</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> New Report
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex gap-2 mb-4">
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <Filter size={12} /> Filter:
        </div>
        {['all', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className="px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize"
            style={{
              background: filter === s ? 'var(--accent-red)' : 'var(--bg-card)',
              color: filter === s ? 'white' : 'var(--text-secondary)',
              border: `1px solid ${filter === s ? 'transparent' : 'var(--border)'}`,
            }}>
            {s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['#', 'Title', 'Category', 'Level', 'Status', 'Reporter', 'Date', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-medium" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center">
                  <Loader2 size={16} className="animate-spin mx-auto" style={{ color: 'var(--text-secondary)' }} />
                </td></tr>
              ) : reports.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                  No incident reports yet. Click "New Report" to submit one.
                </td></tr>
              ) : (
                reports.map(r => <ReportRow key={r.id} report={r} onUpdate={load} />)
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && <NewReportModal onClose={() => setShowModal(false)} onCreated={load} />}
    </div>
  )
}
