import { useEffect, useMemo, useState } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import VisitorForm from './pages/VisitorForm.jsx'
import ReviewQueue from './pages/ReviewQueue.jsx'
import CaseLibrary from './pages/CaseLibrary.jsx'
import AuditViewer from './pages/AuditViewer.jsx'
import Evaluation from './pages/Evaluation.jsx'
import EvidencePack from './pages/EvidencePack.jsx'
import SubmissionCentre from './pages/SubmissionCentre.jsx'
import TestLab from './pages/TestLab.jsx'
import ProofLab from './pages/ProofLab.jsx'
import LoopControl from './pages/LoopControl.jsx'
import AmdStatus from './pages/AmdStatus.jsx'
import { api } from './api.js'
import { APP_VERSION, RELEASE_LABEL } from './release.js'
import brandMark from './assets/gatetrack-sentinel-mark.svg'

const tabs = [
  ['dashboard', 'Command centre', '01'],
  ['intake', 'Visitor intake', '02'],
  ['reviews', 'Risk review', '03'],
  ['cases', 'Case library', '04'],
  ['evidence', 'Evidence pack', '05'],
  ['audit', 'Audit trail', '06'],
  ['agent', 'AI review agent', '07'],
  ['amd', 'AMD infrastructure', '08'],
  ['submission', 'Submission evidence', '09'],
]

const pageMeta = {
  dashboard: {
    eyebrow: 'Product command centre',
    title: 'GateTrack command centre',
    description: 'Show product value, judging fit, workflow completeness and verifiable AMD runtime evidence.',
  },
  intake: {
    eyebrow: 'Operational intake',
    title: 'Visitor risk triage',
    description: 'Validate, secure, route and ground each synthetic visitor request.',
  },
  reviews: {
    eyebrow: 'Human authority',
    title: 'Risk review workspace',
    description: 'Resolve elevated and blocked cases with a documented human decision.',
  },
  cases: {
    eyebrow: 'Operational records',
    title: 'Case library',
    description: 'Search synthetic cases, inspect provenance and prepare audit evidence.',
  },
  evidence: {
    eyebrow: 'Compliance evidence',
    title: 'Audit-ready evidence pack',
    description: 'Package visitor context, route, policy grounding, AI narrative, proof hash and audit chain for review.',
  },
  audit: {
    eyebrow: 'Evidence trail',
    title: 'Audit timeline',
    description: 'Inspect every deterministic, policy, model and human workflow event.',
  },
  agent: {
    eyebrow: 'AI control layer',
    title: 'Sentinel review agent',
    description: 'Compare deterministic controls with the optional five-case Fireworks live-provider quality check.',
  },
  proof: {
    eyebrow: 'Proof-carrying operations',
    title: 'Decision proof studio',
    description: 'Verify source confidence, expose policy tensions and replay evidence changes without altering the original case.',
  },
  loops: {
    eyebrow: 'Loop engineering',
    title: 'Bounded execution observatory',
    description: 'Inspect triggers, goals, permitted tools, verification, retries, escalation and terminal states.',
  },
  testlab: {
    eyebrow: 'Release candidate',
    title: 'Feature test lab',
    description: 'Validate the complete concept feature by feature before publication and recording.',
  },
  amd: {
    eyebrow: 'Hackathon infrastructure',
    title: 'AMD + Fireworks runtime',
    description: 'Show verified Fireworks execution for bounded review, with Gemma evidence kept separate until Gemma actually runs.',
  },
  submission: {
    eyebrow: 'Unicorn Track evidence',
    title: 'Submission evidence centre',
    description: 'Map the product directly to Unicorn Track judging: originality, completeness, market potential and AMD use.',
  },
}

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [latestCaseId, setLatestCaseId] = useState('')
  const [refreshToken, setRefreshToken] = useState(0)
  const [auditRefreshToken, setAuditRefreshToken] = useState(0)
  const [toast, setToast] = useState(null)
  const [health, setHealth] = useState(null)
  const [healthState, setHealthState] = useState('loading')
  const [scenarioRequest, setScenarioRequest] = useState({ key: '', token: 0 })
  const [aboutOpen, setAboutOpen] = useState(false)

  const meta = useMemo(() => pageMeta[tab] || pageMeta.dashboard, [tab])

  const refreshHealth = async () => {
    setHealthState('loading')
    try {
      const payload = await api.health()
      setHealth(payload)
      setHealthState('online')
    } catch {
      setHealth(null)
      setHealthState('offline')
    }
  }

  useEffect(() => {
    refreshHealth()
    const timer = window.setInterval(refreshHealth, 5000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const created = (caseId) => {
    setLatestCaseId(caseId)
    setRefreshToken((value) => value + 1)
    setAuditRefreshToken((value) => value + 1)
    window.setTimeout(refreshHealth, 250)
  }

  const decisionRecorded = ({ caseId, action }) => {
    setLatestCaseId(caseId)
    setRefreshToken((value) => value + 1)
    setAuditRefreshToken((value) => value + 1)
    setToast({
      tone: ['reject', 'acknowledge-block'].includes(action) ? 'danger' : action === 'approve' ? 'success' : 'warning',
      message: `Human decision recorded: ${action.replaceAll('-', ' ')}. Audit evidence refreshed.`,
    })
    setTab('audit')
  }

  const openAudit = (caseId) => {
    setLatestCaseId(caseId)
    setAuditRefreshToken((value) => value + 1)
    setTab('audit')
  }

  const openScenario = (key) => {
    setScenarioRequest({ key, token: Date.now() })
    setTab('intake')
    setToast({ tone: 'success', message: `${key[0].toUpperCase()}${key.slice(1)} scenario loaded for testing.` })
  }

  const resetComplete = () => {
    setLatestCaseId('')
    setRefreshToken((value) => value + 1)
    setAuditRefreshToken((value) => value + 1)
    setToast({ tone: 'warning', message: 'Synthetic cases and audit events were reset.' })
  }

  const callabilityVerified = Boolean(health?.agent?.callability_verified)
  const circuitOpen = Boolean(health?.agent?.circuit_open)
  const circuitReason = health?.agent?.circuit_reason || health?.agent?.live_model_unavailable_reason || ''
  const liveConfigured = Boolean(['fireworks', 'gemma', 'amd'].includes(health?.model_mode) || health?.agent?.mode === 'fireworks')
  const lastProbe = health?.agent?.last_probe || {}
  const providerLabel = healthState === 'loading'
    ? 'Checking runtime…'
    : healthState === 'offline'
      ? 'Backend offline'
      : circuitOpen
        ? circuitReason.includes('quota')
          ? 'Safe fallback · quota unavailable'
          : 'Safe fallback · provider circuit open'
        : callabilityVerified
          ? 'Fireworks provider verified'
          : liveConfigured
            ? lastProbe?.attempted
              ? Number(lastProbe?.http_status) === 404
                ? 'Fireworks reached · model unavailable'
                : lastProbe?.error_category === 'authentication'
                  ? 'Fireworks authentication failed'
                  : `Probe failed · ${String(lastProbe?.error_category || 'check diagnostics').replaceAll('_', ' ')}`
              : 'Fireworks key configured · test required'
            : 'Demo-safe mock fallback'
  const runtimeTone = healthState === 'offline' ? 'offline' : callabilityVerified ? 'agent' : healthState === 'online' ? 'fallback' : 'checking'
  const displayedRelease = health?.release || RELEASE_LABEL
  const displayedVersion = health?.version || APP_VERSION

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true"><img src={brandMark} alt="" /></div>
        <div className="brand-copy">
          <strong>GateTrack Sentinel</strong>
          <span>AUREX SICOS Advisory Ltd · AMD Act II Edition</span>
        </div>
        <div className="version-pill" title={`${displayedRelease} · v${displayedVersion}`}>RC2.5.14 · AMD Act II</div>
        <button type="button" className="topbar-status" onClick={refreshHealth}>
          <span className={`live-dot live-dot--${runtimeTone}`} />
          {providerLabel}
        </button>
        <button type="button" className="about-trigger" onClick={() => setAboutOpen(true)}>About</button>
        <div className="demo-pill">Synthetic data only</div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <div className="sidebar-intro">
            <p className="eyebrow">Human-governed workflow</p>
            <strong>Product visible.<br />Proof attached.<br />Authority preserved.</strong>
          </div>

          <nav className="side-nav" aria-label="Application sections">
            {tabs.map(([key, label, number]) => (
              <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
                <span>{number}</span>
                <strong>{label}</strong>
              </button>
            ))}
          </nav>

          <div className="sidebar-note">
            <strong>Public-safe demo</strong>
            <span>Synthetic data only. Not legal, regulatory, security, immigration, sanctions or compliance advice.</span>
          </div>
        </aside>

        <section className="workspace">
          <header className="workspace-header">
            <div>
              <p className="eyebrow">{meta.eyebrow}</p>
              <h1>{meta.title}</h1>
            </div>
            <p>{meta.description}</p>
            {latestCaseId && <button className="case-chip" onClick={() => openAudit(latestCaseId)}>Latest: {latestCaseId}</button>}
          </header>

          <main className="workspace-content">
            {tab === 'dashboard' && <Dashboard onNavigate={setTab} onScenario={openScenario} />}
            {tab === 'intake' && (
              <VisitorForm
                onCaseCreated={created}
                requestedScenario={scenarioRequest.key}
                scenarioToken={scenarioRequest.token}
              />
            )}
            {tab === 'reviews' && <ReviewQueue refreshToken={refreshToken} onDecision={decisionRecorded} />}
            {tab === 'cases' && <CaseLibrary refreshToken={refreshToken} onOpenAudit={openAudit} onOpenProof={(caseId) => { setLatestCaseId(caseId); setTab('proof') }} />}
            {tab === 'evidence' && <EvidencePack latestCaseId={latestCaseId} refreshToken={refreshToken} onOpenAudit={openAudit} onOpenProof={(caseId) => { setLatestCaseId(caseId); setTab('proof') }} />}
            {tab === 'audit' && <AuditViewer latestCaseId={latestCaseId} refreshToken={auditRefreshToken} />}
            {tab === 'agent' && <Evaluation onRuntimeRefresh={refreshHealth} />}
            {tab === 'proof' && <ProofLab latestCaseId={latestCaseId} refreshToken={refreshToken} onOpenAudit={openAudit} />}
            {tab === 'loops' && <LoopControl latestCaseId={latestCaseId} refreshToken={refreshToken} />}
            {tab === 'testlab' && (
              <TestLab
                onScenario={openScenario}
                onNavigate={setTab}
                onResetComplete={resetComplete}
              />
            )}
            {tab === 'amd' && <AmdStatus />}
            {tab === 'submission' && (
              <SubmissionCentre
                onScenario={openScenario}
                onNavigate={setTab}
                onResetComplete={resetComplete}
              />
            )}
          </main>
        </section>
      </div>

      {aboutOpen && (
        <div className="modal-backdrop about-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAboutOpen(false) }}>
          <section className="about-modal" role="dialog" aria-modal="true" aria-labelledby="about-title">
            <div className="about-modal__header">
              <div className="about-logo-row">
                <img src={brandMark} alt="GateTrack Sentinel logo mark" />
                <div>
                  <p className="eyebrow">AUREX SICOS Advisory Ltd</p>
                  <h2 id="about-title">About GateTrack Sentinel</h2>
                </div>
              </div>
              <button type="button" className="modal-close" onClick={() => setAboutOpen(false)} aria-label="Close about panel">×</button>
            </div>
            <p>
              GateTrack Sentinel is the AI control layer inside the broader GateTrack product line: a human-governed
              compliance intelligence workflow for visitor-risk triage, evidence tracking, bounded review and proof-carrying decisions.
            </p>
            <div className="about-builders">
              <div><span>Lead Developer / Co-Founder</span><strong>Chaturparsad Baijnath</strong></div>
              <div><span>Co-Developer / Founder</span><strong>Sarasvadee Kistnen Baijnath</strong></div>
            </div>
            <p className="about-note">
              RC2.5.14 distinguishes blocked tool attempts from actual unauthorised execution, verifies the read-only policy context and freezes the functional scope for submission.
              Synthetic educational demonstration only; no real compliance, legal, immigration, security or sanctions decisions are made.
            </p>
          </section>
        </div>
      )}
      {toast && <div className={`toast toast--${toast.tone}`} role="status">{toast.message}</div>}
    </div>
  )
}
