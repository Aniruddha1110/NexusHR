import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:9090/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-logout on 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────
export const loginUser  = (data: { email: string; password: string }) =>
  API.post('/auth/login', data)

export const registerUser = (data: { name: string; email: string; password: string }) =>
  API.post('/auth/register', data)

export const loginAdmin = (data: { email: string; password: string }) =>
  API.post('/auth/admin/login', data)

// ── Employees ─────────────────────────────────
export const getEmployees   = ()      => API.get('/employees')
export const getEmployee    = (id: number) => API.get(`/employees/${id}`)
export const createEmployee = (data: unknown) => API.post('/employees', data)
export const updateEmployee = (id: number, data: unknown) => API.put(`/employees/${id}`, data)
export const deleteEmployee = (id: number) => API.delete(`/employees/${id}`)

// ── Clients ───────────────────────────────────
export const getClients   = ()      => API.get('/clients')
export const getClient    = (id: number) => API.get(`/clients/${id}`)
export const createClient = (data: unknown) => API.post('/clients', data)
export const updateClient = (id: number, data: unknown) => API.put(`/clients/${id}`, data)
export const deleteClient = (id: number) => API.delete(`/clients/${id}`)

// ── Departments ───────────────────────────────
export const getDepartments   = ()      => API.get('/departments')
export const getDepartment    = (id: number) => API.get(`/departments/${id}`)
export const createDepartment = (data: unknown) => API.post('/departments', data)
export const updateDepartment = (id: number, data: unknown) => API.put(`/departments/${id}`, data)
export const deleteDepartment = (id: number) => API.delete(`/departments/${id}`)

// ── Job Locations ─────────────────────────────
export const getJobLocations   = ()      => API.get('/job-locations')
export const getJobLocation    = (id: number) => API.get(`/job-locations/${id}`)
export const createJobLocation = (data: unknown) => API.post('/job-locations', data)
export const updateJobLocation = (id: number, data: unknown) => API.put(`/job-locations/${id}`, data)
export const deleteJobLocation = (id: number) => API.delete(`/job-locations/${id}`)

// ── Admin ─────────────────────────────────────
export const getAdminProfile  = ()      => API.get('/admin/profile')
export const updateAdminImage = (data: FormData) =>
  API.put('/admin/profile/image', data, { headers: { 'Content-Type': 'multipart/form-data' } })

export default API

// ── User Profile ──────────────────────────────────────────
export const getUserProfile   = ()                  => API.get('/user/profile')
export const updateUserProfile = (data: unknown)    => API.put('/user/profile', data)

// ── Admin Profile (updated) ───────────────────────────────
export const getAdminProfileFull   = ()             => API.get('/admin/profile')
export const updateAdminProfile    = (data: unknown) => API.put('/admin/profile', data)
export const uploadAdminImage      = (data: FormData) =>
  API.put('/admin/profile/image', data, { headers: { 'Content-Type': 'multipart/form-data' } })

// ── Admin User Management ─────────────────────────────────
export const getAllUsers       = ()                        => API.get('/admin/users')
export const deleteUser       = (id: number)              => API.delete(`/admin/users/${id}`)
export const resetUserPassword = (id: number, newPassword: string) =>
  API.put(`/admin/users/${id}/reset-password`, { newPassword })