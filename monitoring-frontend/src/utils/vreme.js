
export function parseDatum(v) {
  if (!v) return null
  if (Array.isArray(v)) {
    const [y, mo, d, h = 0, mi = 0, s = 0] = v
    return new Date(y, mo - 1, d, h, mi, s)
  }
  const s = String(v).replace(/(\.\d{3})\d+/, '$1')
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatVreme(v) {
  const d = v instanceof Date ? v : parseDatum(v)
  if (!d) return '—'
  return d.toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function formatDatumVreme(v) {
  const d = v instanceof Date ? v : parseDatum(v)
  if (!d) return '—'
  return d.toLocaleString('sr-RS', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  })
}

export function formatTrajanje(ms) {
  if (ms == null || Number.isNaN(ms)) return '—'
  const ukupno = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(ukupno / 3600)
  const m = Math.floor((ukupno % 3600) / 60)
  const s = ukupno % 60
  const pad = (n) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}
