import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: '24px', padding: '24px', textAlign: 'center',
    }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '40px 40px', opacity: 0.3, pointerEvents: 'none' }} />

      <div style={{ animation: 'fadeUp 0.5s ease' }}>
        <p style={{ fontSize: '120px', fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--text-muted)', lineHeight: 1, letterSpacing: '-0.05em' }}>404</p>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px', letterSpacing: '-0.02em' }}>Page not found</h1>
        <p style={{ marginTop: '10px', color: 'var(--text-secondary)', fontSize: '15px' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '32px' }}>
          <button onClick={() => navigate(-1)}
            style={{ padding: '11px 24px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            ← Go Back
          </button>
          <button onClick={() => navigate('/')}
            style={{ padding: '11px 24px', background: 'var(--accent-cyan)', color: '#000', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
            Go Home
          </button>
        </div>
      </div>
    </div>
  )
}