import { Navigate, Outlet } from 'react-router-dom'

export default function AdminProtectedRoute() {
  const token = localStorage.getItem('token')
  const role  = localStorage.getItem('role')
  if (!token || role !== 'ADMIN') return <Navigate to="/admin/login" replace />
  return <Outlet />
}