import { NavLink, useNavigate } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

const userNavItems = [
  { to: '/',              icon: '⬡', label: 'Dashboard'       },
  { to: '/employees',     icon: '◈', label: 'Employees'       },
  { to: '/clients',       icon: '◇', label: 'Clients'         },
  { to: '/departments',   icon: '▣', label: 'Departments'     },
  { to: '/job-locations', icon: '◎', label: 'Job Locations'   },
  { to: '/filter',        icon: '⊹', label: 'Filter & Search' },
  { to: '/profile',       icon: '◉', label: 'My Profile'      },
]

const adminNavItems = [
  { to: '/admin',         icon: '⬡', label: 'Dashboard'       },
  { to: '/employees',     icon: '◈', label: 'Employees'       },
  { to: '/clients',       icon: '◇', label: 'Clients'         },
  { to: '/departments',   icon: '▣', label: 'Departments'     },
  { to: '/job-locations', icon: '◎', label: 'Job Locations'   },
  { to: '/filter',        icon: '⊹', label: 'Filter & Search' },
  { to: '/admin/users',   icon: '◈', label: 'Manage Users'    },
  { to: '/admin/profile', icon: '◉', label: 'Admin Profile'   },
]

export default function Navbar() {
  const navigate = useNavigate()
  const role     = localStorage.getItem('role')
  const isAdmin  = role === 'ADMIN'
  const navItems = isAdmin ? adminNavItems : userNavItems
  const accent   = isAdmin ? 'var(--accent-purple)' : 'var(--accent-cyan)'
  const activeBg = isAdmin ? 'rgba(124,58,237,0.08)' : 'rgba(0,212,255,0.08)'
  const activeBdr= isAdmin ? '1px solid rgba(124,58,237,0.2)' : '1px solid rgba(0,212,255,0.2)'

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('name')
    navigate(isAdmin ? '/admin/login' : '/login')
  }

  return (
    <aside style={{
      width: '240px', minHeight: '100vh',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '28px 16px',
      position: 'fixed', top: 0, left: 0, zIndex: 100,
    }}>

      {/* Logo */}
      <div style={{ padding: '0 12px 20px', borderBottom: '1px solid var(--border)', marginBottom: '20px' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: accent, letterSpacing: '-0.03em' }}>
          Nexus<span style={{ color: 'var(--text-primary)' }}>HR</span>
        </span>
        {isAdmin && (
          <div style={{ marginTop: '8px', display: 'inline-block', padding: '3px 10px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '999px' }}>
            <span style={{ fontSize: '10px', color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.08em' }}>FOUNDER / ADMIN</span>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/' || item.to === '/admin'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '11px 14px', borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 500,
              color:      isActive ? accent : 'var(--text-secondary)',
              background: isActive ? activeBg : 'transparent',
              border:     isActive ? activeBdr : '1px solid transparent',
              transition: 'all 0.2s ease', textDecoration: 'none',
            })}
          >
            <span style={{ fontSize: '16px' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Theme Toggle */}
      <div style={{ marginTop: '12px', marginBottom: '8px' }}>
        <ThemeToggle />
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '11px 14px', borderRadius: 'var(--radius-sm)',
          fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 500,
          color: 'var(--text-secondary)', background: 'transparent',
          border: '1px solid var(--border)', cursor: 'pointer',
          transition: 'all 0.2s ease', width: '100%',
        }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLButtonElement
          el.style.color       = 'var(--accent-red)'
          el.style.borderColor = 'rgba(239,68,68,0.3)'
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLButtonElement
          el.style.color       = 'var(--text-secondary)'
          el.style.borderColor = 'var(--border)'
        }}
      >
        <span>⏻</span> Logout
      </button>
    </aside>
  )
}