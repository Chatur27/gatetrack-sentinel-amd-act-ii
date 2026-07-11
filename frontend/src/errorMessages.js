function cleanMessage(value) {
  const message = String(value || '').trim()
  return message.replace(/^Value error,\s*/i, '').replace(/^Assertion failed,\s*/i, '').trim()
}

function collectMessages(value, output = []) {
  if (value == null) return output
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    const cleaned = cleanMessage(value)
    if (cleaned) output.push(cleaned)
    return output
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectMessages(item, output))
    return output
  }
  if (typeof value === 'object') {
    if (typeof value.msg === 'string') collectMessages(value.msg, output)
    else if (typeof value.message === 'string') collectMessages(value.message, output)
    else if (typeof value.detail === 'string') collectMessages(value.detail, output)
    else if (value.detail != null) collectMessages(value.detail, output)
    else if (value.errors != null) collectMessages(value.errors, output)
    return output
  }
  return output
}

export function extractApiErrorMessage(payload, status) {
  const messages = collectMessages(payload?.detail ?? payload?.errors ?? payload)
  const unique = [...new Set(messages)]
  if (unique.length) return unique.join(' ')
  return `Request failed with status ${status}`
}
