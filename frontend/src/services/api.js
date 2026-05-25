/**
 * API service layer — all HTTP calls live here.
 * Uses Axios with a base URL pointing to the FastAPI backend.
 */
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: log outgoing calls in dev ─────────────────────────
api.interceptors.request.use((config) => config)

// ── Response interceptor: normalize errors ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(msg))
  }
)

// ─── Tickets API ────────────────────────────────────────────────────────────

export const ticketsApi = {
  /** Fetch paginated, filtered ticket list */
  getAll: (params = {}) => api.get('/tickets', { params }).then(r => r.data),

  /** Fetch a single ticket by ID */
  getById: (id) => api.get(`/tickets/${id}`).then(r => r.data),

  /** Create a new ticket */
  create: (data) => api.post('/tickets', data).then(r => r.data),

  /** Partially update a ticket */
  update: (id, data) => api.put(`/tickets/${id}`, data).then(r => r.data),

  /** Delete a ticket */
  delete: (id) => api.delete(`/tickets/${id}`),
}

// ─── Analytics API ──────────────────────────────────────────────────────────

export const analyticsApi = {
  /** Full analytics summary for the dashboard */
  getSummary: () => api.get('/analytics/summary').then(r => r.data),

  getCategories:  () => api.get('/analytics/categories').then(r => r.data),
  getPriorities:  () => api.get('/analytics/priorities').then(r => r.data),
  getDepartments: () => api.get('/analytics/departments').then(r => r.data),
  getTrends:      () => api.get('/analytics/trends').then(r => r.data),
}

export default api
