import Navbar from '../components/Navbar'

const quickLinks = [
  { label: 'Employees',     path: '/employees',      icon: '◈', color: 'var(--accent-cyan)',   desc: 'Manage your workforce' },
  { label: 'Clients',       path: '/clients',         icon: '◇', color: 'var(--accent-purple)', desc: 'Track client accounts'  },
  { label: 'Departments',   path: '/departments',     icon: '▣', color: 'var(--accent-green)',  desc: 'Org structure overview' },
  { label: 'Job Locations', path: '/job-locations',   icon: '◎', color: 'var(--accent-orange)', desc: 'Office & remote sites'  },
]

export default function DashboardPage() {
  const name = localStorage.getItem('name') || 'User'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>
        {/* Header */}
        <div style={{ marginBottom: '48px', animation: 'fadeUp 0.5s ease' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Welcome back</p>
          <h1 style={{ fontSize: '40px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Good day, <span style={{ color: 'var(--accent-cyan)' }}>{name}</span>
          </h1>
          <p style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '15px' }}>
            Here's an overview of your NexusHR workspace.
          </p>
        </div>

        {/* Quick Access Cards */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{ fontSize: '14px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '20px' }}>Quick Access</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {quickLinks.map((item, i) => (
              <a
                key={item.path}
                href={item.path}
                style={{
                  display: 'block', padding: '24px',
                  background: 'var(--bg-card)', border: `1px solid ${item.color}20`,
                  borderRadius: 'var(--radius-lg)', textDecoration: 'none',
                  transition: 'all 0.25s ease',
                  animation: `fadeUp 0.5s ease ${i * 0.07}s both`,
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLAnchorElement
                  el.style.transform = 'translateY(-4px)'
                  el.style.borderColor = `${item.color}40`
                  el.style.boxShadow = `0 12px 40px ${item.color}15`
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLAnchorElement
                  el.style.transform = 'translateY(0)'
                  el.style.borderColor = `${item.color}20`
                  el.style.boxShadow = 'none'
                }}
              >
                <div style={{ fontSize: '28px', marginBottom: '14px', color: item.color }}>{item.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{item.label}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.desc}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Info Banner */}
        <div style={{ padding: '20px 24px', background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ fontSize: '20px', color: 'var(--accent-cyan)' }}>◈</span>
          <div>
            <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>Backend connection</p>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Make sure your Spring Boot backend is running at <code style={{ background: 'rgba(0,212,255,0.1)', padding: '1px 6px', borderRadius: '4px', fontSize: '12px', color: 'var(--accent-cyan)' }}>localhost:9090</code>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}