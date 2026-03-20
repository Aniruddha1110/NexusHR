import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LoginPage               from './pages/LoginPage'
import RegisterPage            from './pages/RegisterPage'
import AdminLoginPage          from './pages/AdminLoginPage'
import DashboardPage           from './pages/DashboardPage'
import EmployeePage            from './pages/EmployeePage'
import ClientPage              from './pages/ClientPage'
import DepartmentPage          from './pages/DepartmentPage'
import JobLocationPage         from './pages/JobLocationPage'
import AdminDashboardPage      from './pages/AdminDashboardPage'
import AdminProfilePage        from './pages/AdminProfilePage'
import AdminUserManagementPage from './pages/AdminUserManagementPage'
import UserProfilePage         from './pages/UserProfilePage'
import NotFoundPage            from './pages/NotFoundPage'
import FilterPage              from './pages/FilterPage'
import ProtectedRoute          from './components/ProtectedRoute'
import AdminProtectedRoute     from './components/AdminProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login"       element={<LoginPage />} />
        <Route path="/register"    element={<RegisterPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* User Protected Routes — also accessible by ADMIN */}
        <Route element={<ProtectedRoute />}>
          <Route path="/"               element={<DashboardPage />} />
          <Route path="/employees"      element={<EmployeePage />} />
          <Route path="/clients"        element={<ClientPage />} />
          <Route path="/departments"    element={<DepartmentPage />} />
          <Route path="/job-locations"  element={<JobLocationPage />} />
          <Route path="/filter"         element={<FilterPage />} />
          <Route path="/profile"        element={<UserProfilePage />} />
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin"          element={<AdminDashboardPage />} />
          <Route path="/admin/profile"  element={<AdminProfilePage />} />
          <Route path="/admin/users"    element={<AdminUserManagementPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App