import axios from 'axios'

const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api/v1'

const api = axios.create({ baseURL: BASE })

// Attach token
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// Auth
export const login = (username: string, password: string) =>
  api.post('/auth/login', { username, password }).then(r => r.data)

export const register = (data: { username: string; email: string; full_name: string; password: string }) =>
  api.post('/auth/register', data).then(r => r.data)

export const getMe = () => api.get('/auth/me').then(r => r.data)

// Scan
export const scanUrl = (url: string) =>
  api.post('/scan/url', { url }).then(r => r.data)

export const scanText = (text: string) =>
  api.post('/scan/text', { text }).then(r => r.data)

export const scanUrlPublic = (url: string) =>
  api.post('/scan/public/url', { url }).then(r => r.data)

export const scanTextPublic = (text: string) =>
  api.post('/scan/public/text', { text }).then(r => r.data)

export const getScanHistory = () =>
  api.get('/scan/history').then(r => r.data)

// Reports
export const createReport = (data: object) =>
  api.post('/reports/', data).then(r => r.data)

export const getReports = (status?: string) =>
  api.get('/reports/', { params: status ? { status } : {} }).then(r => r.data)

export const updateReport = (id: number, data: object) =>
  api.patch(`/reports/${id}`, data).then(r => r.data)

// Dashboard
export const getDashboardStats = () =>
  api.get('/dashboard/stats').then(r => r.data)
