interface AdminCardProps {
  title: string
  value: number | string
  icon: string
  color: string
  subtitle?: string
}

export default function AdminCard({ title, value, icon, color, subtitle }: AdminCardProps) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: `1px solid ${color}30`,
      borderRadius: 'var(--radius-lg)', padding: '24px',
      display: 'flex', flexDirection: 'column', gap: '12px',
      transition: 'all 0.3s ease', cursor: 'default',
      boxShadow: `0 0 30px ${color}10`,
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(-3px)'
        el.style.boxShadow = `0 12px 40px ${color}20`
        el.style.borderColor = `${color}50`
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = `0 0 30px ${color}10`
        el.style.borderColor = `${color}30`
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '6px' }}>
            {title}
          </p>
          <p style={{ fontSize: '36px', fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
            {value}
          </p>
        </div>
        <div style={{
          width: '48px', height: '48px', borderRadius: 'var(--radius-md)',
          background: `${color}15`, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '22px', color,
        }}>
          {icon}
        </div>
      </div>
      {subtitle && (
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{subtitle}</p>
      )}
    </div>
  )
}