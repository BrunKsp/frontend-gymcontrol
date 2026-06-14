import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api'

export const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gym_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gym_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ user: { id: string; name: string; email: string; role: string }; token: string }>('/auth/login', { email, password }),
  profile: () => api.get('/auth/profile'),
}

// Students
export const studentsApi = {
  getAll: () => api.get('/students'),
  getOne: (id: string) => api.get(`/students/${id}`),
  create: (data: object) => api.post('/students', data),
  update: (id: string, data: object) => api.patch(`/students/${id}`, data),
  remove: (id: string) => api.delete(`/students/${id}`),
}

// Plans
export const plansApi = {
  getAll: () => api.get('/plans'),
  getOne: (id: string) => api.get(`/plans/${id}`),
  create: (data: object) => api.post('/plans', data),
  update: (id: string, data: object) => api.patch(`/plans/${id}`, data),
  remove: (id: string) => api.delete(`/plans/${id}`),
}

// Monthlies
export const monthliesApi = {
  getAll: () => api.get('/monthlies'),
  getOne: (id: string) => api.get(`/monthlies/${id}`),
  create: (data: object) => api.post('/monthlies', data),
  update: (id: string, data: object) => api.patch(`/monthlies/${id}`, data),
  markAsPaid: (id: string) => api.patch(`/monthlies/${id}/pay`),
  remove: (id: string) => api.delete(`/monthlies/${id}`),
}

// Attendances
export const attendancesApi = {
  getAll: () => api.get('/attendances'),
  getByDate: (date: string) => api.get(`/attendances?date=${date}`),
  create: (data: object) => api.post('/attendances', data),
  checkOut: (id: string) => api.patch(`/attendances/${id}/checkout`),
  update: (id: string, data: object) => api.patch(`/attendances/${id}`, data),
  remove: (id: string) => api.delete(`/attendances/${id}`),
}

// Dashboard
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
}
