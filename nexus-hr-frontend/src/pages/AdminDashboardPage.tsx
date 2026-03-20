import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import AdminCard from '../components/AdminCard'
import { getEmployees, getClients, getDepartments, getJobLocations } from '../services/api'

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Admin'
  const [counts, setCounts] = useState({ employees: 0, clients: 0, departments: 0, locations: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [e, c, d, l] = await Promise.all([
          getEmployees(), getClients(), getDepartments(), getJobLocations()
        ])
        setCounts({
          employees:   e.data.length,
          clients:     c.data.length,
          departments: d.data.length,
          locations:   l.data.length,
        })
      } catch { /* backend not connected yet */ }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    navigate('/admin/login')
  }

  const navItems = [
    { label: 'Dashboard',     path: '/admin',          icon: '⬡', active: true  },
    { label: 'Profile',       path: '/admin/profile',  icon: '◈', active: false },
    { label: 'Employees',     path: '/employees',      icon: '◇', active: false },
    { label: 'Clients',       path: '/clients',        icon: '▣', active: false },
    { label: 'Departments',   path: '/departments',    icon: '◎', active: false },
    { label: 'Job Locations', path: '/job-locations',  icon: '◉', active: false },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Admin Sidebar */}
      <aside style={{ width: '240px', minHeight: '100vh', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '28px 16px', position: 'fixed', top: 0, left: 0, zIndex: 100 }}>
        <div style={{ padding: '0 12px 32px', borderBottom: '1px solid var(--border)', marginBottom: '24px' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--accent-purple)', letterSpacing: '-0.03em' }}>
            Nexus<span style={{ color: 'var(--text-primary)' }}>HR</span>
          </span>
          <div style={{ marginTop: '8px', display: 'inline-block', padding: '3px 10px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '999px' }}>
            <span style={{ fontSize: '10px', color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.08em' }}>ADMIN</span>
          </div>
        </div>
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map(item => (
            <Link key={item.path} to={item.path} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '11px 14px', borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 500,
              color: item.active ? 'var(--accent-purple)' : 'var(--text-secondary)',
              background: item.active ? 'rgba(124,58,237,0.08)' : 'transparent',
              border: item.active ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent',
              textDecoration: 'none', transition: 'all 0.2s',
            }}>
              <span style={{ fontSize: '16px' }}>{item.icon}</span>{item.label}
            </Link>
          ))}
        </nav>
        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', width: '100%', transition: 'all 0.2s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent-red)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(239,68,68,0.3)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)' }}>
          <span>⏻</span> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>
        {/* Header */}
        <div style={{ marginBottom: '48px', animation: 'fadeUp 0.5s ease' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Control Panel</p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Welcome back</p>
          <h1 style={{ fontSize: '40px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Good day, <span style={{ color: 'var(--accent-purple)' }}>{name}</span>
          </h1>
          <p style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '15px' }}>
            Monitor and manage all NexusHR data from one place.
          </p>
        </div>

        {/* Stat Cards */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '28px', marginBottom: '12px', animation: 'pulse-glow 2s infinite', color: 'var(--accent-purple)' }}>◎</div>
            Loading statistics...
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', marginBottom: '48px' }}>
            <AdminCard title="Employees"    value={counts.employees}   icon="◈" color="var(--accent-cyan)"   subtitle="Total workforce"       />
            <AdminCard title="Clients"      value={counts.clients}     icon="◇" color="var(--accent-purple)" subtitle="Active accounts"        />
            <AdminCard title="Departments"  value={counts.departments} icon="▣" color="var(--accent-green)"  subtitle="Organisational units"   />
            <AdminCard title="Locations"    value={counts.locations}   icon="◎" color="var(--accent-orange)" subtitle="Office & remote sites"  />
          </div>
        )}

        {/* Quick Actions */}
        <div>
          <h2 style={{ fontSize: '14px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '20px' }}>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { label: 'Manage Employees',  path: '/employees',     color: 'var(--accent-cyan)'   },
              { label: 'Manage Clients',    path: '/clients',       color: 'var(--accent-purple)' },
              { label: 'Manage Departments',path: '/departments',   color: 'var(--accent-green)'  },
              { label: 'Manage Locations',  path: '/job-locations', color: 'var(--accent-orange)' },
              { label: 'Admin Profile',     path: '/admin/profile', color: '#888'                 },
            ].map(item => (
              <Link key={item.path} to={item.path} style={{
                display: 'block', padding: '16px 20px',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', textDecoration: 'none',
                fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600,
                color: item.color, transition: 'all 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = `${item.color}40`; (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)' }}
              >
                → {item.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}