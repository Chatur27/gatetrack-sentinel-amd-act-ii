import { useEffect, useMemo, useState } from 'react'
import { api, downloadJson } from '../api.js'
import StatusBadge from '../components/StatusBadge.jsx'

function shortHash(value = '') {
  if (!value) return 'not generated'
  return value.length > 18 ? `${value.slice(0, 10)}…${value.slice(-8)}` : value
}

function humanise(value = '') {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export default function EvidencePack({ latestCaseId = '', refreshToken = 0, onOpenAudit, onOpenProof }) {
  const [cases, setCases] = useState([])
  const [selectedId, setSelectedId] = useState(latestCaseId)
  const [evidence, setEvidence] = useState(null)
  const [amdEvidence, setAmdEvidence] = useState(null)
  const [proof, setProof] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const selected = useMemo(
    () => cases.find((item) => item.case_id === selectedId) || cases[0] || null,
    [cases, selectedId],
  )

  const loadCases = async () => {
    setBusy(true)
    setError('')
    try {
      const records = await api.getCases({ limit: 200 })
      setCases(records)
      setSelectedId((current) => latestCaseId || (records.some((item) => item.case_id === current) ? current : records[0]?.case_id || ''))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { loadCases() }, [refreshToken])
  useEffect(() => { if (latestCaseId) setSelectedId(latestCaseId) }, [latestCaseId])

  const loadEvidence = async (caseId = selected?.case_id) => {
    if (!caseId) return
    setBusy(true)
    setError('')
    try {
      const [evidencePayload, amdPayload, proofPayload] = await Promise.all([
        api.getEvidence(caseId),
        api.getAmdEvidence(caseId),
        api.getProof(caseId),
      ])
      setEvidence(evidencePayload)
      setAmdEvidence(amdPayload)
      setProof(proofPayload)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (selected?.case_id) loadEvidence(selected.case_id)
  }, [selected?.case_id])

  const exportEvidence = () => {
    if (!selected || !amdEvidence) return
    downloadJson(`${selected.case_id}-amd-evidence-pack.json`, amdEvidence)
  }

  const exportProof = () => {
    if (!selected || !proof) return
    downloadJson(`${selected.case_id}-proof-packet.json`, proof)
  }

  const runtime = amdEvidence?.amd_runtime || {}
  const packetHash = proof?.integrity?.packet_hash || amdEvidence?.proof?.packet_hash || ''

  return (
    <section className="evidence-layout page-fill evidence-layout--polish">
      <aside className="panel evidence-list-panel">
        <div className="panel__heading compact-heading">
          <div><p className="eyebrow">Audit-ready exports</p><h2>Evidence pack builder</h2></div>
          <button className="secondary mini-button" onClick={loadCases} disabled={busy}>{busy ? '…' : 'Refresh'}</button>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="evidence-case-list panel-scroll">
          {cases.length === 0 ? (
            <div className="empty-state"><strong>No evidence yet</strong><span>Run Visitor Intake first, then return here.</span></div>
          ) : cases.map((item) => (
            <button
              key={item.case_id}
              className={`evidence-case-item evidence-case-item--stable ${selected?.case_id === item.case_id ? 'active' : ''}`}
              onClick={() => setSelectedId(item.case_id)}
            >
              <strong>{item.request.visitor_name}</strong>
              <small>{item.case_id}</small>
              <span>{humanise(item.risk.route)} · score {item.risk.score}</span>
              <StatusBadge value={item.status} />
            </button>
          ))}
        </div>
      </aside>

      <article className="panel evidence-detail-panel evidence-detail-panel--polish">
        {!selected ? (
          <div className="empty-state empty-state--large"><strong>Select a case</strong><span>The exportable evidence package will appear here.</span></div>
        ) : (
          <>
            <div className="library-detail-header evidence-header">
              <div><p className="eyebrow">Selected evidence pack</p><h2>{selected.request.visitor_name}</h2><span>{selected.case_id}</span></div>
              <StatusBadge value={selected.status} />
            </div>
            <div className="evidence-metrics evidence-metrics--compact">
              <div><span>Decision route</span><strong>{humanise(selected.risk.route)}</strong></div>
              <div><span>Runtime</span><strong>{humanise(runtime.execution_mode || 'pending')}</strong></div>
              <div><span>Provider request</span><strong>{shortHash(runtime.provider_request_id || '')}</strong></div>
              <div><span>Proof hash</span><strong>{shortHash(packetHash)}</strong><small>{packetHash ? 'Verified SHA-256 packet' : 'Generate proof to populate'}</small></div>
            </div>
            <div className="evidence-pack-grid evidence-pack-grid--compact">
              <div className="case-context-card"><span className="section-kicker">Included records</span><ul className="compact-list"><li>Request, validation state and risk route</li><li>Policy grounding and security gate</li><li>Bounded AI narrative or explicit fallback</li><li>Human action, audit events and proof hashes</li></ul></div>
              <div className="case-context-card"><span className="section-kicker">AMD runtime evidence</span><ul className="compact-list"><li>{runtime.provider_status || 'Runtime status pending'}</li><li>{runtime.model_invoked ? 'Live provider invocation recorded' : 'No live provider invocation in this case'}</li><li>{runtime.token_usage && Object.keys(runtime.token_usage).length ? 'Token usage attached' : 'No token usage recorded'}</li><li>Hardware identity requires platform corroboration</li></ul></div>
            </div>
            <div className="case-summary-card case-summary-card--compact">
              <strong>{selected.review ? 'Review summary' : 'Pre-model decision'}</strong>
              <p>{selected.review?.summary || 'This case was resolved by deterministic controls before a live model narrative was allowed.'}</p>
            </div>
            <div className="library-actions library-actions--polish">
              <button className="secondary" onClick={() => onOpenAudit?.(selected.case_id)}>Open audit trail</button>
              <button className="secondary" onClick={() => onOpenProof?.(selected.case_id)}>Open proof studio</button>
              <button className="secondary" onClick={exportProof} disabled={!proof}>Download proof</button>
              <button className="primary" onClick={exportEvidence} disabled={!amdEvidence}>{busy ? 'Preparing…' : 'Download AMD evidence pack'}</button>
            </div>
          </>
        )}
      </article>
    </section>
  )
}
