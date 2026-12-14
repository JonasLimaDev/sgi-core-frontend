// sgi-core-frontend/shared/utils/apiError.ts
export function extractApiError(error: unknown, fallback = 'Ocorreu um erro na requisição.'): string {
  if (!error || typeof error !== 'object') return fallback

  const data = (error as { data?: { detail?: unknown } }).data
  const detail = data?.detail

  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map(item => (item && typeof item === 'object' && 'msg' in item ? String(item.msg) : ''))
      .filter(Boolean)
    if (messages.length > 0) return messages.join(' ')
  }

  return fallback
}