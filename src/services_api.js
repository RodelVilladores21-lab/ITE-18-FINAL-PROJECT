const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export function getToken() { return localStorage.getItem('agri_token') }
export function setSession(token, user) {
  localStorage.setItem('agri_token', token)
  localStorage.setItem('agri_user', JSON.stringify(user))
}
export function clearSession() {
  localStorage.removeItem('agri_token')
  localStorage.removeItem('agri_user')
}

export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  const payload = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401) clearSession()
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
    throw new Error(message || `Request failed (${response.status})`)
  }
  return payload
}
export const apiLogin = (email, password) => api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
export const apiRegister = (full_name, email, password) => api('/auth/register', { method: 'POST', body: JSON.stringify({ full_name, email, password }) })
