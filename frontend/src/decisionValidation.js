const BLOCKED_COMPACT_REASONS = new Set([
  'testreason',
  'placeholder',
  'demoreason',
  'because',
  'approved',
  'rejected',
])

export function validateDecisionReason(rawValue) {
  const value = String(rawValue || '').trim()
  if (value.length < 10) {
    return {
      valid: false,
      message: 'Use at least 10 meaningful characters and state the evidence for this action.',
    }
  }

  const compact = [...value.toLowerCase()].filter((character) => /[a-z0-9]/.test(character)).join('')
  if (new Set(compact).size < 4) {
    return {
      valid: false,
      message: 'Repeated characters are not evidence. Describe the specific control finding or review basis.',
    }
  }

  if (BLOCKED_COMPACT_REASONS.has(compact)) {
    return {
      valid: false,
      message: 'State the evidence supporting the action rather than using a placeholder.',
    }
  }

  return { valid: true, message: 'Evidence reason ready.' }
}
