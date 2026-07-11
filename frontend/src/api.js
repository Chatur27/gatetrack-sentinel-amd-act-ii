import { extractApiErrorMessage } from './errorMessages.js'

const API_BASE = import.meta.env.VITE_API_BASE || ''

async function request(path, options = {}) {
  const { timeoutMs = 30000, signal: externalSignal, headers: optionHeaders, ...fetchOptions } = options
  const controller = new AbortController()
  let timedOut = false
  const abortFromExternal = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort()
    else externalSignal.addEventListener('abort', abortFromExternal, { once: true })
  }
  const timer = window.setTimeout(() => { timedOut = true; controller.abort() }, timeoutMs)
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(optionHeaders || {}) },
      signal: controller.signal,
      ...fetchOptions,
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(extractApiErrorMessage(payload, response.status))
    }
    return payload
  } catch (error) {
    if (error?.name === 'AbortError') {
      if (timedOut) throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)} seconds.`)
      throw new Error('Request cancelled.')
    }
    throw error
  } finally {
    window.clearTimeout(timer)
    externalSignal?.removeEventListener?.('abort', abortFromExternal)
  }
}

function queryString(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  })
  const rendered = query.toString()
  return rendered ? `?${rendered}` : ''
}

export const api = {
  health: () => request('/api/health'),
  amdStatus: () => request('/api/amd/status'),
  probeAmd: () => request('/api/amd/probe', { method: 'POST' }),
  createCase: (body, options = {}) => request('/api/visitors', { method: 'POST', body: JSON.stringify(body), timeoutMs: 45000, ...options }),
  getCase: (caseId) => request(`/api/visitors/${encodeURIComponent(caseId)}`),
  getCases: (params = {}) => request(`/api/cases${queryString(params)}`),
  getCaseSummary: () => request('/api/cases/summary'),
  getReviews: () => request('/api/reviews'),
  getAudit: (caseId) => request(`/api/audits/${encodeURIComponent(caseId)}`),
  getEvidence: (caseId) => request(`/api/exports/cases/${encodeURIComponent(caseId)}`),
  getAmdEvidence: (caseId) => request(`/api/exports/cases/${encodeURIComponent(caseId)}/amd`),
  getProof: (caseId) => request(`/api/proof/${encodeURIComponent(caseId)}`),
  verifyProof: (caseId) => request(`/api/proof/${encodeURIComponent(caseId)}/verify`),
  verifyPortableProof: (packet) => request('/api/proof/verify-portable', { method: 'POST', body: JSON.stringify(packet) }),
  runProofTamperDemo: (caseId) => request(`/api/proof/${encodeURIComponent(caseId)}/tamper-demo`),
  getReplayScenarios: () => request('/api/replay/scenarios'),
  runReplay: (caseId, scenario) => request(`/api/replay/${encodeURIComponent(caseId)}`, { method: 'POST', body: JSON.stringify({ scenario }) }),
  getLoopContracts: () => request('/api/loops/contracts'),
  getLoopRuns: (caseId = '') => request(`/api/loops/runs${queryString({ case_id: caseId })}`),
  getLoopSummary: (caseId = '') => request(`/api/loops/summary${queryString({ case_id: caseId })}`),
  simulateLoop: (scenario) => request('/api/loops/simulate', { method: 'POST', body: JSON.stringify({ scenario }) }),
  decide: (caseId, action, body) =>
    request(`/api/reviews/${encodeURIComponent(caseId)}/${action}`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  runEvaluation: () => request('/api/evaluation/run', { method: 'POST' }),
  runAgentEvaluation: (options = {}) => request('/api/evaluation/agent/run', { method: 'POST', timeoutMs: 70000, ...options }),
  runSystemCheck: () => request('/api/system/check', { method: 'POST' }),
  resetDemo: () => request('/api/demo/reset', { method: 'DELETE' }),
}

export function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
