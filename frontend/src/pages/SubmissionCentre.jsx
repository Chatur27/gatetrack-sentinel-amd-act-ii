import { useEffect, useState } from 'react'
import { api } from '../api.js'

const deliverables = [
  ['Product description', 'Ready', 'Final short and long submission copy included in docs/submission.'],
  ['Video presentation', 'Ready', 'Final three-minute demonstration prepared for Lablab submission.'],
  ['Public GitHub', 'Ready', 'Public repository, README, CI, Docker setup and IP boundary published.'],
  ['Demo URL', 'Ready', 'Public Vercel application connected to the Render API.'],
  ['Presentation PDF', 'Ready', 'Final corrected pitch deck exported in PDF format.'],
  ['Containerization', 'Ready', 'Dockerfile and Docker Compose configuration included in the release.'],
]

export default function SubmissionCentre({ onScenario, onNavigate, onResetComplete }) {
  const [resetting, setResetting] = useState(false)
  const [runtime, setRuntime] = useState(null)
  useEffect(() => { api.amdStatus().then(setRuntime).catch(() => setRuntime(null)) }, [])
  const providerVerified = Boolean(runtime?.callability_verified)
  const reviewAccepted = Boolean(runtime?.latest_execution?.review_output_accepted)
  const criteriaCards = [
    ['Creativity and originality', 'Proof-carrying compliance decisions with bounded AI, replay and human authority.'],
    ['Completeness', 'Command centre, intake, risk review, evidence pack, audit trail, AI review and runtime diagnostics.'],
    ['Product / market potential', 'AUREX SICOS product line for regulated SMEs, casinos, DNFBPs and audit teams.'],
    ['Use of AMD platforms', providerVerified
      ? reviewAccepted
        ? 'Verified Fireworks transport and an accepted structured review attach request, latency, token and model evidence.'
        : 'Fireworks transport is verified; structured review acceptance and deterministic fallback remain separately evidenced.'
      : 'Provider attempts and deterministic fallback are recorded truthfully; live AMD/Fireworks transport remains pending verification.'],
  ]
  const resetDemo = async () => {
    if (!window.confirm('Reset all synthetic cases, audit events and loop records?')) return
    setResetting(true)
    try { await api.resetDemo(); onResetComplete?.() } finally { setResetting(false) }
  }
  const readyCount = deliverables.filter((item) => item[1] === 'Ready').length
  return (
    <section className="submission-centre page-fill submission-centre--polish submission-centre--rc254 submission-centre--rc255 submission-centre--rc256 submission-centre--rc257 submission-centre--rc258 submission-centre--rc2510 submission-centre--rc2512">
      <div className="panel submission-hero-panel submission-hero-panel--polish">
        <div><p className="eyebrow">Unicorn Track evidence centre</p><h2>GateTrack Sentinel maps directly to the judging criteria.</h2><p>GateTrack does not let AI make the access decision; it makes every AI-assisted review bounded, traceable, replayable and independently verifiable.</p></div>
        <div className="submission-proof-grid submission-proof-grid--criteria">{criteriaCards.map(([title, detail]) => <div key={title}><strong>{title}</strong><span>{detail}</span></div>)}</div>
      </div>
      <div className="submission-value-strip" aria-label="Competition value summary">
        <div><strong>What AMD/Fireworks unlocks</strong><span>Supervisor-ready, policy-grounded narratives after deterministic controls complete.</span></div>
        <div><strong>Primary market</strong><span>Security and compliance teams in regulated SMEs, casinos, DNFBPs and audit operations.</span></div>
        <div><strong>Commercial path</strong><span>Containerised subscription deployment plus implementation and compliance-support services.</span></div>
      </div>
      <div className="submission-bottom-grid submission-bottom-grid--rc254">
        <div className="panel deliverables-panel deliverables-panel--rc254">
          <div className="split-panel-heading"><div><p className="eyebrow">What to submit</p><h2>Final asset checklist</h2></div><div className="readiness-score"><strong>{readyCount}/6</strong><span>assets ready</span></div></div>
          <div className="deliverables-grid deliverables-grid--rc255">{deliverables.map(([title, status, detail]) => <div className="deliverable-card" key={title}><div className="deliverable-card__header"><strong>{title}</strong><div className={`asset-status asset-status--${status.toLowerCase()}`}>{status}</div></div><span>{detail}</span></div>)}</div>
          <button className="primary submission-runtime-button" onClick={() => onNavigate('amd')}>{providerVerified ? 'Show verified provider proof' : 'View runtime diagnostics'}</button>
        </div>
        <aside className="panel recording-path-panel recording-path-panel--rc254 recording-path-panel--rc256">
          <p className="eyebrow">Suggested video path</p><h2>3-minute demo flow</h2>
          <ol className="demo-flow-list"><li><strong>0:00–0:20</strong><span>Problem, product promise and AUREX SICOS positioning.</span></li><li><strong>0:20–1:20</strong><span>Visitor intake, risk route and human review.</span></li><li><strong>1:20–2:10</strong><span>Evidence pack, audit trail and proof-carrying decision.</span></li><li><strong>2:10–2:50</strong><span>AMD/Fireworks runtime, discovery and fallback boundary.</span></li><li><strong>2:50–3:00</strong><span>Market potential and closing claim.</span></li></ol>
          <div className="submission-actions-row"><button onClick={() => onScenario('review')}>Load review case</button><button onClick={() => onNavigate('testlab')}>Open release checks</button><button className="danger-outline full-row" onClick={resetDemo} disabled={resetting}>{resetting ? 'Resetting…' : 'Reset demo data'}</button></div>
        </aside>
      </div>
    </section>
  )
}
