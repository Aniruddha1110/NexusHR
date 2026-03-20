interface Column<T> {
  key: keyof T | string
  label: string
  render?: (row: T) => React.ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  onEdit?: (row: T) => void
  onDelete?: (row: T) => void
  isLoading?: boolean
}

export default function DataTable<T extends { id?: number }>({
  columns, data, onEdit, onDelete, isLoading
}: DataTableProps<T>) {
  if (isLoading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
      <div style={{ fontSize: '28px', marginBottom: '12px', animation: 'pulse-glow 2s infinite' }}>◎</div>
      Loading data...
    </div>
  )

  return (
    <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
            {columns.map(col => (
              <th key={String(col.key)} style={{
                padding: '14px 18px', textAlign: 'left',
                fontFamily: 'var(--font-display)', fontSize: '12px',
                fontWeight: 600, color: 'var(--text-secondary)',
                letterSpacing: '0.06em', textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}>
                {col.label}
              </th>
            ))}
            {(onEdit || onDelete) && (
              <th style={{ padding: '14px 18px', textAlign: 'right',
                fontFamily: 'var(--font-display)', fontSize: '12px',
                fontWeight: 600, color: 'var(--text-secondary)',
                letterSpacing: '0.06em', textTransform: 'uppercase',
              }}>Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 1} style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No records found
              </td>
            </tr>
          ) : data.map((row, idx) => (
            <tr key={row.id ?? idx} style={{
              borderBottom: '1px solid var(--border)',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {columns.map(col => (
                <td key={String(col.key)} style={{ padding: '14px 18px', fontSize: '14px', color: 'var(--text-primary)' }}>
                  {col.render
                    ? col.render(row)
                    : String((row as Record<string, unknown>)[col.key as string] ?? '—')}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    {onEdit && (
                      <button onClick={() => onEdit(row)} style={{
                        padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                        background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)',
                        color: 'var(--accent-cyan)', fontSize: '12px',
                        fontFamily: 'var(--font-display)', fontWeight: 600,
                        cursor: 'pointer', transition: 'all 0.2s',
                      }}>Edit</button>
                    )}
                    {onDelete && (
                      <button onClick={() => onDelete(row)} style={{
                        padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                        background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                        color: 'var(--accent-red)', fontSize: '12px',
                        fontFamily: 'var(--font-display)', fontWeight: 600,
                        cursor: 'pointer', transition: 'all 0.2s',
                      }}>Delete</button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}