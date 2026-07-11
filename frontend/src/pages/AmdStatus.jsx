import { useEffect, useState } from 'react'
import { api } from '../api.js'

function titleCase(value = '') {
  return String(value).replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}
function shortId(value = '') {
  if (!value) return 'Not recorded'
  return value.length > 24 ? `${value.slice(0, 12)}…${value.slice(-8)}` : value
}
function shortModel(value = '') {
  if (!value) return 'None executed'
  return value.includes('/') ? value.split('/').at(-1) : value
}

const runtimeCards = [
  ['Dynamic catalogue', 'GateTrack queries Fireworks with supports_serverless=true instead of trusting a stale hard-coded fallback.'],
  ['Executed-model truth', 'A model is called effective only after Fireworks returns a successful inference response.'],
  ['Gemma lane', 'Gemma is claimed only when Gemma executes; discovery can prove Fireworks without overstating Gemma use.'],
  ['Bounded authority', 'AI drafts evidence narratives; validation, security, routing, scoring and humans remain authoritative.'],
]

export default function AmdStatus() {
  const [status, setStatus] = useState(null)
  const [state, setState] = useState('loading')
  const [probeState, setProbeState] = useState('idle')
  const [error, setError] = useState('')

  const refresh = async () => {
    setState('loading'); setError('')
    try { setStatus(await api.amdStatus()); setState('online') }
    catch (err) { setError(err.message); setState('offline') }
  }
  const probe = async () => {
    setProbeState('running'); setError('')
    try { await api.probeAmd(); setProbeState('complete'); await refresh() }
    catch (err) { setError(err.message); setProbeState('failed'); await refresh() }
  }
  useEffect(() => { refresh() }, [])

  const agent = status?.agent || {}
  const latest = status?.latest_execution || {}
  const lastProbe = status?.last_probe || agent?.last_probe || {}
  const discovery = status?.serverless_discovery || agent?.serverless_discovery || {}
  const configured = Boolean(status?.fireworks_key_configured)
  const transportVerified = Boolean(status?.callability_verified || lastProbe?.ready)
  const providerFailed = Boolean(lastProbe?.attempted && !lastProbe?.ready)
  const deterministicSafetyUsed = Boolean(latest?.fallback_used)
  const structuredReviewAccepted = Boolean(latest?.review_output_accepted)
  const structuredReviewRejected = Boolean(latest?.live_attempted && deterministicSafetyUsed && latest?.provider_error_code === 'output_validation')
  const gemmaExecuted = Boolean(latest?.gemma_execution_demonstrated || lastProbe?.gemma_execution_demonstrated)
  const requestedModel = latest?.requested_model || status?.requested_model || status?.model_name || agent?.requested_model
  const probeModel = transportVerified ? lastProbe?.effective_model : null
  const latestReviewModel = latest?.model_invoked ? latest?.effective_model : null
  const failureClass = latest?.provider_error_code || latest?.fallback_reason || lastProbe?.error_category
  const discoveredNames = (discovery?.models || []).map((item) => item?.name).filter(Boolean)
  const catalogueDiscovered = Boolean(discovery?.model_count || discoveredNames.length || ['discovered', 'ready', 'complete'].includes(String(discovery?.status || '').toLowerCase()))

  const reviewStatus = structuredReviewAccepted
    ? 'Structured review accepted'
    : structuredReviewRejected
      ? 'Output rejected · fallback applied'
      : latest?.live_attempted
        ? 'Live review attempted'
        : 'No live review yet'

  return (
    <section className="amd-layout page-fill amd-layout--polish amd-layout--rc254 amd-layout--rc255 amd-layout--rc256">
      <div className="panel amd-hero amd-hero--polish">
        <div className="panel__heading compact-heading">
          <div><p className="eyebrow">AMD + Fireworks runtime</p><h2>GateTrack Sentinel by AUREX SICOS</h2></div>
          <div className="inline-actions">
            <button className="secondary" onClick={refresh}>{state === 'loading' ? 'Checking…' : 'Refresh'}</button>
            <button className="primary" onClick={probe} disabled={!configured || probeState === 'running'}>
              {probeState === 'running' ? 'Discovering + testing…' : 'Discover and test live model'}
            </button>
          </div>
        </div>
        {error && <div className="error">{error}</div>}

        <div className="amd-grid amd-grid--compact amd-grid--rc256">
          <div className={deterministicSafetyUsed ? 'metric-warning' : latest?.case_id ? 'metric-safe' : 'metric-safe'}>
            <span>GateTrack safety workflow</span>
            <strong>{deterministicSafetyUsed ? 'Deterministic fallback completed' : latest?.case_id ? 'Controlled case recorded' : 'No case yet'}</strong>
            <small>{latest?.case_id || 'Run one guided review after provider verification'}</small>
          </div>
          <div className={transportVerified ? 'metric-pass' : providerFailed ? 'metric-warning' : configured ? 'metric-safe' : 'metric-warning'}>
            <span>Provider transport</span>
            <strong>{transportVerified ? 'Fireworks transport verified' : providerFailed ? 'Provider reached · probe failed' : configured ? 'Key configured · unverified' : 'API key missing'}</strong>
            <small>{transportVerified ? `HTTP ${lastProbe?.http_status || 200} · ${lastProbe?.latency_ms || 0} ms` : providerFailed ? titleCase(lastProbe?.error_category || 'probe failed') : 'Run discovery before recording'}</small>
          </div>
          <div className={probeModel ? 'metric-pass' : 'metric-safe'}>
            <span>Last probe model</span>
            <strong title={probeModel || ''}>{shortModel(probeModel)}</strong>
            <small>{probeModel ? titleCase(lastProbe?.selected_model_source || 'verified execution') : 'No failed candidate is labelled effective'}</small>
          </div>
          <div className={structuredReviewAccepted ? 'metric-pass' : structuredReviewRejected ? 'metric-warning' : 'metric-safe'}>
            <span>Structured review</span>
            <strong>{reviewStatus}</strong>
            <small>{structuredReviewAccepted ? shortModel(latestReviewModel) : structuredReviewRejected ? 'Provider response failed GateTrack schema validation' : 'Probe success and review acceptance are tracked separately'}</small>
          </div>
        </div>

        <div className={`callout compact-callout runtime-callout ${providerFailed || structuredReviewRejected ? 'runtime-warning' : ''}`}>
          <strong>{transportVerified ? 'Fireworks execution evidence recorded' : providerFailed ? 'Provider attempt recorded truthfully' : catalogueDiscovered ? 'Catalogue discovered · live probe pending' : 'Discovery has not run yet'}</strong>
          <p>{transportVerified
            ? structuredReviewRejected
              ? `Fireworks executed ${shortModel(probeModel)} successfully for the connectivity probe. The latest case response did not pass GateTrack's structured-output checks, so deterministic fallback preserved the workflow.`
              : `Fireworks executed ${shortModel(probeModel)}. Request ID, latency and model identity are available for evidence export.`
            : providerFailed
              ? 'No candidate completed inference. GateTrack records the failure classification and preserves the workflow through deterministic safety fallback without claiming live execution.'
              : catalogueDiscovered
                ? `GateTrack found ${discovery?.model_count || discoveredNames.length} current text candidates. Run the live test to verify one model and attach provider evidence.`
                : 'The test action queries the official serverless catalogue, ranks text/chat candidates, and verifies one with a minimal inference request.'}</p>
        </div>

        <div className="runtime-proof-grid runtime-proof-grid--rc255">
          {runtimeCards.map(([title, detail]) => <div key={title}><strong>{title}</strong><span>{detail}</span></div>)}
        </div>
        <div className="callout compact-callout runtime-callout">
          <strong>Judging proof boundary</strong>
          <p>{status?.boundary || 'Deterministic controls remain authoritative; model review is bounded and locally validated.'}</p>
        </div>
      </div>

      <aside className="panel amd-notes amd-notes--compact amd-diagnostics--rc254 amd-diagnostics--rc255 amd-diagnostics--rc256">
        <p className="eyebrow">Provider diagnostics</p><h2>Evidence snapshot</h2>
        <dl className="amd-definition-list amd-definition-list--compact amd-definition-list--rc255 amd-definition-list--rc256">
          <div><dt>Release</dt><dd>RC2.5.14 · AMD Act II</dd></div>
          <div><dt>Requested model</dt><dd>{requestedModel || 'Not configured'}</dd></div>
          <div><dt>Preferred candidate</dt><dd>{status?.preferred_serverless_model || agent?.preferred_serverless_model || 'Automatic discovery'}</dd></div>
          <div><dt>Discovery status</dt><dd>{titleCase(discovery?.status || 'not run')} · {discovery?.model_count || 0} text candidates</dd></div>
          <div><dt>Probe model</dt><dd>{probeModel || 'None'}</dd></div>
          <div><dt>Probe status</dt><dd>{transportVerified ? 'Transport verified' : titleCase(lastProbe?.status || 'not run')}</dd></div>
          <div><dt>Probe HTTP</dt><dd>{lastProbe?.http_status || 'Not recorded'}</dd></div>
          <div><dt>Probe request</dt><dd title={lastProbe?.provider_request_id || ''}>{shortId(lastProbe?.provider_request_id)}</dd></div>
          <div><dt>Structured review</dt><dd>{reviewStatus}</dd></div>
          <div><dt>Latest review validation</dt><dd>{failureClass ? titleCase(failureClass) : structuredReviewAccepted ? 'Accepted' : 'Not recorded'}</dd></div>
          <div><dt>Safety response</dt><dd>{deterministicSafetyUsed ? `Deterministic fallback · ${titleCase(latest?.fallback_reason || 'used')}` : 'Not used in latest case'}</dd></div>
          <div><dt>Gemma evidence</dt><dd>{gemmaExecuted ? 'Execution proven' : 'Not yet proven'}</dd></div>
        </dl>
        <div className="amd-diagnostics-footer">
          <div className="discovery-preview">
            <strong>Discovered candidates</strong>
            <span>{discoveredNames.length ? discoveredNames.slice(0, 4).map(shortModel).join(' · ') : 'Run discovery to load the current Fireworks catalogue.'}</span>
          </div>
          <div className="boundary-callout agent-boundary"><strong>Hardware claim scope</strong><span>{status?.hardware_attestation_note || 'Provider metadata does not by itself prove the specific GPU identity.'}</span></div>
        </div>
      </aside>
    </section>
  )
}
