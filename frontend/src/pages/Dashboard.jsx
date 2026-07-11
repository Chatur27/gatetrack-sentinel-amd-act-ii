import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

function titleCase(value = '') {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function statusText(amdStatus, health) {
  if (!health) return 'Backend checking'
  const live = Boolean(amdStatus?.live_model_available || health?.agent?.live_model_available)
  const configured = Boolean(amdStatus?.fireworks_key_configured)
  if (live) return 'Fireworks provider verified'
  if (configured) return 'Configured + safe fallback'
  return 'Demo-safe fallback'
}

const judgingCards = [
  ['Creativity', 'Proof-carrying compliance decisions, not another chatbot.'],
  ['Completeness', 'Intake → review → evidence pack → audit trail → AMD proof.'],
  ['Market', 'AUREX SICOS workflow product for regulated SMEs and audit teams.'],
  ['AMD use', 'Verified Fireworks transport and bounded review evidence remain separately auditable.'],
]

export default function Dashboard({ onNavigate, onScenario }) {
  const [health, setHealth] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loops, setLoops] = useState(null)
  const [amdStatus, setAmdStatus] = useState(null)
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')

  const load = async () => {
    setState('loading')
    setError('')
    try {
      const [healthPayload, summaryPayload, loopPayload, amdPayload] = await Promise.all([
        api.health(),
        api.getCaseSummary(),
        api.getLoopSummary(),
        api.amdStatus(),
      ])
      setHealth(healthPayload)
      setSummary(summaryPayload)
      setLoops(loopPayload)
      setAmdStatus(amdPayload)
      setState('online')
    } catch (err) {
      setError(err.message)
      setState('offline')
    }
  }

  useEffect(() => { load() }, [])

  const cards = useMemo(() => ([
    ['Product', 'GateTrack', 'Operational visitor-risk and evidence workflow platform.'],
    ['AI layer', 'Sentinel', 'Bounded review, grounding, proof packets and replay.'],
    ['Track', 'Unicorn', 'Startup product demo with verifiable provider execution.'],
    ['Runtime', statusText(amdStatus, health), amdStatus?.model_name || health?.model_name || 'accounts/fireworks/models/gemma-3-27b-it'],
  ]), [amdStatus, health])

  return (
    <section className="dashboard-layout page-fill dashboard-layout--polish">
      <div className="panel product-hero-panel product-hero-panel--compact">
        <div className="product-hero-copy">
          <p className="eyebrow">AUREX SICOS · Unicorn Track product demo</p>
          <h2>GateTrack Sentinel turns visitor-risk operations into audit-ready evidence.</h2>
          <p>
            RC2.5.14 freezes the GateTrack product story after verified live structured reviews and corrects loop-control evidence: a compliance workflow for regulated teams, with Sentinel as the
            AI control layer and a verified Fireworks runtime, with Gemma evidence treated as a separate deployment lane.
          </p>
        </div>
        <div className="product-hero-actions">
          <button className="primary" onClick={() => onScenario?.('review')}>Run guided review</button>
          <button className="secondary" onClick={() => onNavigate?.('amd')}>Show AMD runtime</button>
          <button className="secondary" onClick={() => onNavigate?.('submission')}>Submission evidence</button>
        </div>
        {error && <div className="error">{error}</div>}
      </div>

      <div className="dashboard-grid dashboard-grid--compact">
        {cards.map(([label, value, detail]) => (
          <div className="dashboard-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{detail}</small>
          </div>
        ))}
      </div>

      <div className="dashboard-lower-grid dashboard-lower-grid--polish">
        <div className="panel workflow-map-panel workflow-map-panel--compact">
          <div className="panel__heading compact-heading">
            <div><p className="eyebrow">End-to-end product flow</p><h2>GateTrack operating model</h2></div>
          </div>
          <div className="workflow-roadmap workflow-roadmap--compact">
            <button onClick={() => onNavigate?.('intake')}><span>01</span><strong>Capture visitor context</strong><small>Host, purpose, area, timing and identity basis.</small></button>
            <button onClick={() => onNavigate?.('reviews')}><span>02</span><strong>Route risk decision</strong><small>Automatic clearance, review, escalation or block.</small></button>
            <button onClick={() => onNavigate?.('evidence')}><span>03</span><strong>Build evidence pack</strong><small>Policy grounding, proof hash and audit chain.</small></button>
            <button onClick={() => onNavigate?.('amd')}><span>04</span><strong>Bounded AMD AI review</strong><small>Fireworks drafts a public-safe narrative; controls stay authoritative.</small></button>
          </div>
        </div>

        <aside className="panel product-status-panel product-status-panel--polish">
          <div className="split-panel-heading">
            <div><p className="eyebrow">Judging fit</p><h2>Unicorn Track proof</h2></div>
            <button className="secondary mini-button" onClick={load}>{state === 'loading' ? '…' : 'Refresh'}</button>
          </div>
          <div className="judging-proof-grid judging-proof-grid--dashboard">
            {judgingCards.map(([title, detail]) => <div key={title}><strong>{title}</strong><span>{detail}</span></div>)}
          </div>
          <dl className="product-definition-list product-definition-list--compact judging-metrics-strip">
            <div><dt>Cases</dt><dd>{summary?.total ?? 0}</dd></div>
            <div><dt>Review queue</dt><dd>{summary?.by_status?.awaiting_human_review ?? 0}</dd></div>
            <div><dt>Loop contracts</dt><dd>{loops ? `${loops.bounded_runs}/${loops.total_runs}` : '0/0'}</dd></div>
            <div><dt>Provider</dt><dd>{titleCase(amdStatus?.provider_mode || health?.model_mode || 'mock')}</dd></div>
            <div><dt>Release</dt><dd>RC2.5.14</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
