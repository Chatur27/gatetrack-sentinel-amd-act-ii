import StatusBadge from './StatusBadge.jsx'
import gateTrackMark from '../assets/gatetrack-sentinel-mark.svg'

const LEAKAGE_MARKERS = [/thinking process/i, /chain[- ]of[- ]thought/i, /analy[sz]e the request/i, /controlled request data/i, /return only json/i, /system prompt/i, /\*\*role:\*\*/i, /\*\*task:\*\*/i]

function titleCase(value = '') {
  return String(value).replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function shortModelName(value = '') {
  const text = String(value || 'deterministic-mock')
  return text.split('/').filter(Boolean).at(-1) || text
}


function shortRequestId(value = '') {
  const text = String(value || '')
  if (text.length <= 28) return text
  return `${text.slice(0, 13)}…${text.slice(-9)}`
}

function copyRequestId(value) {
  if (!value || typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return
  navigator.clipboard.writeText(String(value)).catch(() => {})
}

function publicText(value, fallback) {
  const text = String(value || '').trim()
  if (text && !LEAKAGE_MARKERS.some((pattern) => pattern.test(text))) return text.replaceAll('_', ' ')
  return fallback
}

function publicReviewSummary(record) {
  const summary = publicText(record?.review?.summary, '')
  if (summary) return summary
  const policies = (record?.policies || []).map((policy) => policy.id).join(', ') || 'the selected policy controls'
  return `${record?.request?.visitor_name || 'This visitor'} requires ${String(record?.risk?.route || 'human review').replaceAll('_', ' ')}. The public review is grounded in ${policies}; provider reasoning was withheld because it did not meet the public-safe narrative boundary.`
}

function narrativeSource(review) {
  if (!review) return ['No review', 'mock']
  if (review.fallback_used) return ['Deterministic fallback', 'fallback']
  if (review.model_invoked) return ['Live provider narrative', 'live']
  return ['Deterministic demo', 'mock']
}

function policyLabel(record) {
  const ids = (record?.policies || []).map((policy) => policy.id).filter(Boolean)
  if (!ids.length) return 'None'
  return ids.join(' · ')
}

export default function ResultCard({ record }) {
  if (!record) {
    return (
      <section className="result-card result-card--empty result-card--branded-empty">
        <div className="empty-brand-orbit" aria-hidden="true">
          <img src={gateTrackMark} alt="" />
        </div>
        <p className="eyebrow">GateTrack Sentinel workflow</p>
        <h3>Ready for a synthetic case</h3>
        <p>Load a scenario or edit the request. GateTrack will validate, secure, route and record the case while preserving human authority.</p>
        <div className="empty-steps empty-steps--branded">
          <span><b>01</b><em>Validate</em></span>
          <span><b>02</b><em>Secure</em></span>
          <span><b>03</b><em>Route</em></span>
          <span><b>04</b><em>Record</em></span>
        </div>
      </section>
    )
  }

  const source = narrativeSource(record.review)
  const policyRefCount = record.review?.grounding_policy_ids?.length ?? record.policies?.length ?? 0
  const providerRejected = Boolean(record.review?.provider_request_id && record.review?.fallback_used)
  const modelLabel = record.review?.model_invoked ? 'Provider model' : 'Model'

  return (
    <section className="result-card" aria-live="polite">
      <div className="result-card__header">
        <div>
          <p className="eyebrow">Case outcome</p>
          <h3>{record.case_id}</h3>
        </div>
        <StatusBadge value={record.status} />
      </div>

      <div className="metric-grid">
        <div><span>Route</span><strong>{titleCase(record.risk.route)}</strong></div>
        <div><span>Risk</span><strong>{record.risk.score}</strong></div>
        <div><span>Security</span><strong>{titleCase(record.security?.status || 'not run')}</strong></div>
        <div><span>Policy</span><strong title={policyLabel(record)}>{policyLabel(record)}</strong></div>
      </div>

      {record.review ? (
        <>
          <div className={`agent-provenance agent-provenance--${source[1]}`}>
            <div>
              <span>Final narrative</span>
              <strong>{source[0]}</strong>
            </div>
            <div>
              <span>{modelLabel}</span>
              <strong title={record.review.model_name || 'deterministic-mock'}>{shortModelName(record.review.model_name)}</strong>
            </div>
            <div>
              <span>Policy refs / elapsed</span>
              <strong>{policyRefCount} {policyRefCount === 1 ? 'ref' : 'refs'} · {record.review.latency_ms || 0} ms</strong>
            </div>
          </div>
          {record.review.provider_request_id ? (
            <div
              className={`provider-event-card ${providerRejected ? 'provider-event-card--rejected' : 'provider-event-card--accepted'}`}
              role="status"
            >
              <div className="provider-event-card__copy">
                <strong>{providerRejected
                  ? 'Provider output rejected · Deterministic fallback used'
                  : 'Provider narrative accepted'}</strong>
                <span>{providerRejected
                  ? `${record.review.provider_error_message || titleCase(record.review.fallback_reason || 'output validation')} · ${record.review.attempt_count || 1} attempt${(record.review.attempt_count || 1) === 1 ? '' : 's'} · Request ${shortRequestId(record.review.provider_request_id)}`
                  : `${shortModelName(record.review.model_name)} · Request ${shortRequestId(record.review.provider_request_id)}`}</span>
              </div>
              <button
                type="button"
                className="provider-event-card__copy-button"
                onClick={() => copyRequestId(record.review.provider_request_id)}
                aria-label="Copy provider request ID"
              >
                Copy ID
              </button>
            </div>
          ) : record.review.fallback_used && record.review.fallback_reason ? (
            <div className="fallback-diagnostic" role="status">
              <span>Fallback: <strong>{record.review.fallback_reason.replaceAll('_', ' ')}</strong></span>
              <span>Stage: <strong>{(record.review.failure_stage || 'preflight').replaceAll('_', ' ')}</strong></span>
              <span>Attempts: <strong>{record.review.attempt_count || 0}</strong></span>
            </div>
          ) : null}
          {!record.review.fallback_used && (record.review.repair_used || record.review.mcp_connection_reused) ? (
            <div className="agent-diagnostic" role="status">
              {record.review.mcp_connection_reused ? <span>Policy connection reused</span> : null}
              {record.review.repair_used ? <span>Provider output normalised to the public schema</span> : null}
            </div>
          ) : null}
          <div className="callout compact-callout">
            <strong>Bounded review</strong>
            <p>{publicReviewSummary(record)}</p>
            <small>{publicText(record.review.limitations, 'Synthetic educational assistance only; deterministic controls and an authorised human retain final authority.')}</small>
          </div>
        </>
      ) : (
        <div className="callout compact-callout callout--blocked">
          <strong>Pre-model security gate</strong>
          <p>The input was blocked before any model review could run.</p>
          <small>Human authority is required for the next permitted action.</small>
        </div>
      )}

      <div className="factor-section">
        <div className="section-label"><span>Triggered factors</span><strong>{record.risk.factors.length}</strong></div>
        {record.risk.factors.length > 0 ? (
          <ul className="factor-list">
            {record.risk.factors.map((factor) => (
              <li key={factor.code}>
                <span>{titleCase(factor.code)}</span>
                <strong>+{factor.points}</strong>
              </li>
            ))}
          </ul>
        ) : <p className="empty compact-empty">No elevated rule factors.</p>}
      </div>
    </section>
  )
}
