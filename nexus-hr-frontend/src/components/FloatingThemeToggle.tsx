import { useTheme } from '../context/ThemeContext'

export default function FloatingThemeToggle() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      style={{
        position:   'fixed',
        top:        '20px',
        right:      '20px',
        zIndex:     9999,
        width:      '42px',
        height:     '42px',
        borderRadius: '50%',
        background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
        border:     '1px solid var(--border)',
        color:      'var(--text-secondary)',
        fontSize:   '18px',
        cursor:     'pointer',
        display:    'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease',
        boxShadow:  'var(--shadow-card)',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.transform   = 'scale(1.1)'
        el.style.background  = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'
        el.style.borderColor = 'var(--border-active)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.transform   = 'scale(1)'
        el.style.background  = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
        el.style.borderColor = 'var(--border)'
      }}
    >
      {isDark ? '☀' : '☽'}
    </button>
  )
}