import { useTheme } from '../context/ThemeContext'

interface ThemeToggleProps {
  compact?: boolean  // compact = icon only, no label
}

export default function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      style={{
        display:        'flex',
        alignItems:     'center',
        gap:            compact ? '0' : '8px',
        padding:        compact ? '8px' : '8px 14px',
        borderRadius:   'var(--radius-sm)',
        background:     isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
        border:         `1px solid var(--border)`,
        color:          'var(--text-secondary)',
        fontFamily:     'var(--font-display)',
        fontSize:       '13px',
        fontWeight:     600,
        cursor:         'pointer',
        transition:     'all 0.2s ease',
        whiteSpace:     'nowrap',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.background    = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
        el.style.color         = 'var(--text-primary)'
        el.style.borderColor   = 'var(--border-active)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.background    = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
        el.style.color         = 'var(--text-secondary)'
        el.style.borderColor   = 'var(--border)'
      }}
    >
      {/* Sun / Moon icon */}
      <span style={{ fontSize: '16px', lineHeight: 1 }}>
        {isDark ? '☀' : '☽'}
      </span>
      {!compact && (
        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
      )}
    </button>
  )
}