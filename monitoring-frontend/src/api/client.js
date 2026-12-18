const API_BASE = import.meta.env.VITE_API_BASE || ''
const TOKEN_KEY = 'monitoring.auth'

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function loadAuth() {
  try {
    const auth = JSON.parse(localStorage.getItem(TOKEN_KEY))
    if (!auth?.accessToken || Date.now() >= auth.expiresAt) return null
    return auth
  } catch {
    return null
  }
}

export function saveAuth(auth) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(auth))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
}

let onUnauthorized = () => {}
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

async function porukaGreske(res) {
  try {
    const body = await res.json()
    return body.detail || body.message || body.error || body.title || JSON.stringify(body)
  } catch {
    return res.statusText || `HTTP ${res.status}`
  }
}

export async function request(path, { method = 'GET', body, params, signal } = {}) {
  const url = new URL(API_BASE + path, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
    })
  }
  const headers = { Accept: 'application/json' }
  const auth = loadAuth()
  if (auth) headers.Authorization = `${auth.tokenType || 'Bearer'} ${auth.accessToken}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ApiError(0, 'Server nije dostupan. Da li je backend pokrenut?')
  }

  if (res.status === 401 && auth) {
    clearAuth()
    onUnauthorized()
  }
  if (!res.ok) throw new ApiError(res.status, await porukaGreske(res))
  if (res.status === 204) return null
  const text = await res.text()
  return text ? JSON.parse(text) : null
}
