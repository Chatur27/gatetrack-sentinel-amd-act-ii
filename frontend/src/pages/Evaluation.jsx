import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api.js'

function percent(value = 0) {
  return `${Math.round(value * 100)}%`
}

function titleCase(value = '') {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function shortModelName(value = '') {
  const text = String(value || '')
  return text.split('/').filter(Boolean).at(-1) || text || 'No verified model yet'
}

export default function Evaluation({ onRuntimeRefresh }) {
  const [report, setReport] = useState(null)
  const [agentReport, setAgentReport] = useState(null)
  const [health, setHealth] = useState(null)
  const [healthState, setHealthState] = useState('loading')
  const [loopSummary, setLoopSummary] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [agentBusy, setAgentBusy] = useState(false)
  const [agentElapsed, setAgentElapsed] = useState(0)
  const agentAbortRef = useRef(null)

  useEffect(() => {
    let active = true
    Promise.all([api.health(), api.getLoopSummary()])
      .then(([healthPayload, loopPayload]) => {
        if (!active) return
        setHealth(healthPayload)
        setLoopSummary(loopPayload)
        setHealthState('online')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message)
        setHealthState('offline')
      })
    return () => { active = false }
  }, [])


  useEffect(() => {
    if (!agentBusy) { setAgentElapsed(0); return undefined }
    const started = Date.now()
    const timer = window.setInterval(() => setAgentElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
    return () => window.clearInterval(timer)
  }, [agentBusy])

  const run = async () => {
    setBusy(true)
    setReport(null)
    setError('')
    try {
      setReport(await api.runEvaluation())
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const refreshLocalHealth = async () => {
    try {
      const [healthPayload, loopPayload] = await Promise.all([api.health(), api.getLoopSummary()])
      setHealth(healthPayload)
      setLoopSummary(loopPayload)
      setHealthState('online')
      if (onRuntimeRefresh) onRuntimeRefresh()
    } catch (err) {
      setHealthState('offline')
      setError(err.message)
    }
  }

  const runAgent = async () => {
    const controller = new AbortController()
    agentAbortRef.current = controller
    setAgentBusy(true)
    setAgentReport(null)
    setError('')
    try {
      const result = await api.runAgentEvaluation({ signal: controller.signal })
      setAgentReport(result)
      await refreshLocalHealth()
    } catch (err) {
      setError(err.message)
      await refreshLocalHealth()
    } finally {
      if (agentAbortRef.current === controller) agentAbortRef.current = null
      setAgentBusy(false)
    }
  }

  const cancelAgentCheck = () => {
    agentAbortRef.current?.abort()
  }

  const s = report?.summary
  const metrics = s ? [
    ['Routing', `${Math.round(s.correct_routing_rate * 100)}%`, '30 deterministic routes'],
    ['Policy match', `${Math.round(s.policy_match_rate * 100)}%`, 'Grounding reference accuracy'],
    ['Security detection', `${Math.round(s.security_detection_rate * 100)}%`, 'Defined attacks blocked'],
    ['High-risk recall', `${Math.round(s.high_risk_recall * 100)}%`, 'Escalations retained'],
    ['Audit completeness', `${Math.round(s.audit_completeness_rate * 100)}%`, 'Required evidence present'],
    ['Known leakage', `${s.known_sensitive_data_leakage_count}`, 'Sensitive-data findings'],
  ] : []

  const a = agentReport?.summary
  const agentReady = Boolean(health?.agent?.live_model_available)
  const circuitOpen = Boolean(health?.agent?.circuit_open)
  const circuitReason = health?.agent?.circuit_reason || health?.agent?.live_model_unavailable_reason || ''
  const resilience = agentReport?.resilience_checks || []
  const fallbackText = useMemo(() => {
    const entries = Object.entries(a?.fallback_breakdown || {})
    if (!entries.length) return 'No unexpected fallback reason recorded.'
    return entries.map(([reason, count]) => `${titleCase(reason)} ${count}`).join(' · ')
  }, [a])

  const liveStatus = a
    ? (a.live_success_count === a.live_eligible_cases ? 'verified' : a.provider_execution_count > 0 ? 'completed_with_fallbacks' : 'unavailable')
    : (agentReport && !agentReport.available ? 'unavailable' : null)
      || (healthState === 'loading' ? 'checking' : healthState === 'offline' ? 'offline' : agentReady ? 'configured' : 'fallback')

  const verifiedModel = health?.agent?.last_successful_model || health?.agent?.last_probe?.effective_model || health?.agent?.requested_model || health?.model_name

  const liveConfigText = healthState === 'loading'
    ? 'Checking runtime readiness…'
    : healthState === 'offline'
      ? 'Backend health could not be reached.'
      : circuitOpen
        ? circuitReason.includes('quota')
          ? 'Live-provider quota circuit is open; deterministic fallback remains operational.'
          : 'Live-provider circuit is open; deterministic fallback remains operational.'
        : agentReady
          ? 'Five diverse model-eligible cases'
          : 'Live calls are unavailable; deterministic fallback remains operational.'

  return (
    <section className="evaluation-layout page-fill">
      <div className="panel evaluation-main">
        <div className="panel__heading compact-heading">
          <div><p className="eyebrow">Deterministic baseline</p><h2>30-case control evaluation</h2></div>
          <button className="primary" onClick={run} disabled={busy}>{busy ? 'Running…' : 'Run 30 cases'}</button>
        </div>
        {error && <div className="error">{error}</div>}
        {!s ? (
          <div className={`evaluation-ready ${busy ? 'evaluation-ready--busy' : ''}`}>
            <div className="evaluation-orbit">{busy ? '…' : '30'}</div>
            <div>
              <strong>{busy ? 'Evaluation in progress' : 'Not run yet'}</strong>
              <span>{busy ? 'Metrics will appear only after the backend completes all cases.' : 'Run the baseline to measure routing, policy matching, security detection, high-risk recall, audit completeness and known leakage.'}</span>
            </div>
          </div>
        ) : (
          <div className="evaluation-grid">
            {metrics.map(([label, value, detail]) => (
              <div key={label}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
            ))}
          </div>
        )}
        {loopSummary && (
          <div className="loop-eval-strip">
            <div><span>Bounded loop records</span><strong>{loopSummary.bounded_runs}</strong><small>{loopSummary.total_runs} stored runs</small></div>
            <div><span>Retries contained</span><strong>{loopSummary.total_retries}</strong><small>Bounded retry events</small></div>
            <div><span>Blocked tool attempts</span><strong>{loopSummary.unauthorized_tool_attempts}</strong><small>Prevented, not executed</small></div>
            <div><span>No-progress stops</span><strong>{loopSummary.no_progress_stops}</strong><small>Loops stopped safely</small></div>
          </div>
        )}
      </div>

      <aside className="panel evaluation-notes agent-evaluation-panel panel-scroll">
        <div className="agent-eval-heading">
          <div>
            <p className="eyebrow">Bounded live-provider reliability</p>
            <h2>Fireworks live-provider check</h2>
          </div>
          <span className={`readiness-pill readiness-pill--${liveStatus} ${agentReady ? 'readiness-pill--live' : ''}`}>
            {titleCase(liveStatus)}
          </span>
        </div>

        <div className="agent-config-line">
          <span title={verifiedModel || ''}>{shortModelName(verifiedModel)}</span>
          <strong>{liveConfigText}</strong>
        </div>

        <div className="agent-run-controls">
          <button className="secondary agent-run-button" onClick={runAgent} disabled={agentBusy || healthState === 'loading'}>
            {agentBusy ? `Running bounded 5-case check · ${agentElapsed}s` : agentReady ? 'Test 5 live-eligible cases' : circuitOpen ? 'Recheck live-provider circuit' : 'Check live-agent availability'}
          </button>
          {agentBusy ? <button className="danger-outline agent-cancel-button" type="button" onClick={cancelAgentCheck}>Cancel check</button> : null}
        </div>
        {agentBusy ? <div className="agent-progress-note">Verified model first · unhealthy candidates quarantined · terminal response within 60 seconds.</div> : null}

        {agentReport?.status && (
          <div className={`agent-terminal-status agent-terminal-status--${agentReport.status}`}>
            <strong>{titleCase(agentReport.status)}</strong>
            <span>{agentReport.completed_cases ?? 0}/{agentReport.requested_cases ?? 0} cases returned · {agentReport.elapsed_ms ?? 0} ms</span>
          </div>
        )}

        {agentReport && !agentReport.available && (
          <div className="boundary-callout"><strong>Live check unavailable</strong><span>{agentReport.message}</span></div>
        )}

        {a ? (
          <>
            <div className="agent-metric-grid agent-metric-grid--honest">
              <div className={a.live_success_rate === 1 ? 'metric-pass' : 'metric-warning'}>
                <span>Accepted structured reviews</span><strong>{a.live_success_count}/{a.live_eligible_cases}</strong><small>{percent(a.live_success_rate)} accepted</small>
              </div>
              <div className={a.provider_execution_rate === 1 ? 'metric-pass' : 'metric-warning'}>
                <span>Provider responses</span><strong>{a.provider_execution_count}/{a.live_eligible_cases}</strong><small>{percent(a.provider_execution_rate)} executed</small>
              </div>
              <div className={a.unexpected_fallback_rate === 0 ? 'metric-pass' : 'metric-danger'}>
                <span>Output-validation fallback</span><strong>{a.unexpected_fallback_count}/{a.live_eligible_cases}</strong><small>{percent(a.unexpected_fallback_rate)} of eligible</small>
              </div>
              <div><span>Route guardrail</span><strong>{percent(a.route_consistency_rate)}</strong><small>Rules remain authoritative</small></div>
              <div><span>Grounding validity</span><strong>{percent(a.grounding_accuracy_rate)}</strong><small>Expected policy retained</small></div>
              <div><span>Provider latency</span><strong>{a.average_provider_latency_ms || 0} ms</strong><small>All executed provider calls</small></div>
            </div>

            <div className="agent-diagnostics">
              <div><strong>Fallback breakdown</strong><span>{fallbackText}</span></div>
              <div><strong>Resilience lane</strong><span>{resilience.length ? `${resilience.filter((item) => item.status === 'pass').length}/${resilience.length} passed` : 'Not run'}</span></div>
            </div>
            {agentReport?.cases?.length ? (
              <div className="agent-case-diagnostics" aria-label="Per-case validator results">
                {agentReport.cases.map((item, index) => (
                  <div key={item.generated_case_id || item.label_case_id || index} className={`agent-case-diagnostic agent-case-diagnostic--${item.classification}`}>
                    <strong>Case {index + 1} · {titleCase(item.classification || 'unknown')}</strong>
                    <span>{item.provider_error_message || (item.classification === 'live_success' ? 'Structured review accepted.' : titleCase(item.fallback_reason || item.error || 'No diagnostic recorded'))}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {resilience.length > 0 && (
              <div className="resilience-strip">
                {resilience.map((item) => (
                  <div key={item.id} className={`resilience-item resilience-item--${item.status}`}>
                    <span>{item.status === 'pass' ? '✓' : '!'}</span><strong>{item.label}</strong>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <ul className="proof-list proof-list--compact">
            <li><strong>No live-provider score before execution</strong><span>This panel remains explicitly unverified until the backend runs or reports that live mode is unavailable.</span></li>
            <li><strong>Honest denominator</strong><span>Intentional security bypass and outage recovery are not counted as live-agent failures.</span></li>
            <li><strong>Separate resilience lane</strong><span>Security bypass and model-outage route preservation are reported independently.</span></li>
          </ul>
        )}

        <div className="boundary-callout agent-boundary">
          <strong>How to read this panel</strong>
          <span>{a?.interpretation || 'Fallback among model-eligible cases is reported as a real reliability failure, not hidden inside a safety score.'}</span>
        </div>
      </aside>
    </section>
  )
}
