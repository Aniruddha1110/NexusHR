import { useState } from 'react'
import Navbar from '../components/Navbar'
import { getEmployees, getClients, getDepartments, getJobLocations } from '../services/api'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Employee    { id: number; name: string; email: string; phone: string; position: string; departmentId?: number; departmentName?: string; jobLocationId?: number; jobLocationName?: string }
interface Client      { id: number; name: string; email: string; phone: string; company: string }
interface Department  { id: number; name: string; description: string }
interface JobLocation { id: number; name: string; city: string; country: string; type: string }
type TableKey  = 'employees' | 'clients' | 'departments' | 'jobLocations'
type ViewMode  = 'default' | 'related'

interface Filters {
  employees:    { name: string; position: string; email: string }
  clients:      { name: string; company: string; email: string }
  departments:  { name: string; description: string }
  jobLocations: { name: string; city: string; country: string; type: string }
}

const defaultFilters: Filters = {
  employees:    { name: '', position: '', email: '' },
  clients:      { name: '', company: '', email: '' },
  departments:  { name: '', description: '' },
  jobLocations: { name: '', city: '', country: '', type: '' },
}

const matchStr = (val: unknown, q: string) =>
  !q || String(val ?? '').toLowerCase().includes(q.toLowerCase())

const tableConfig: { key: TableKey; label: string; icon: string; color: string }[] = [
  { key: 'employees',    label: 'Employees',     icon: '◈', color: 'var(--accent-cyan)'   },
  { key: 'clients',      label: 'Clients',       icon: '◇', color: 'var(--accent-purple)' },
  { key: 'departments',  label: 'Departments',   icon: '▣', color: 'var(--accent-green)'  },
  { key: 'jobLocations', label: 'Job Locations', icon: '◎', color: 'var(--accent-orange)' },
]

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  background: 'var(--bg-secondary)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
  fontSize: '13px', outline: 'none', transition: 'border 0.2s',
}
const labelStyle: React.CSSProperties = {
  display: 'block', marginBottom: '5px', fontSize: '11px',
  fontFamily: 'var(--font-display)', fontWeight: 600,
  color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase',
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function TypeBadge({ type }: { type: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    OFFICE: { bg: 'rgba(0,212,255,0.1)',  color: 'var(--accent-cyan)'   },
    REMOTE: { bg: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)'  },
    HYBRID: { bg: 'rgba(245,158,11,0.1)', color: 'var(--accent-orange)' },
  }
  const s = map[type] ?? { bg: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }
  return <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 600, background: s.bg, color: s.color }}>{type}</span>
}

function CountBadge({ count, color }: { count: number; color: string }) {
  return <span style={{ padding: '2px 9px', borderRadius: '999px', fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, background: `${color}18`, color, border: `1px solid ${color}30` }}>{count}</span>
}

// ── Default View — individual tables ─────────────────────────────────────────
function DefaultView({ results, active }: {
  results: { employees: Employee[]; clients: Client[]; departments: Department[]; jobLocations: JobLocation[] }
  active: Set<TableKey>
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeUp 0.35s ease' }}>

      {active.has('employees') && (
        <TableCard title="Employees" icon="◈" color="var(--accent-cyan)" count={results.employees.length}>
          {results.employees.length === 0 ? <EmptyRow /> : (
            <BaseTable headers={['ID','Name','Email','Phone','Position','Department','Location']}>
              {results.employees.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <Td muted>{r.id}</Td>
                  <Td bold>{r.name}</Td>
                  <Td>{r.email}</Td>
                  <Td>{r.phone}</Td>
                  <Td>{r.position}</Td>
                  <Td>{r.departmentName ?? '—'}</Td>
                  <Td>{r.jobLocationName ?? '—'}</Td>
                </tr>
              ))}
            </BaseTable>
          )}
        </TableCard>
      )}

      {active.has('clients') && (
        <TableCard title="Clients" icon="◇" color="var(--accent-purple)" count={results.clients.length}>
          {results.clients.length === 0 ? <EmptyRow /> : (
            <BaseTable headers={['ID','Name','Company','Email','Phone']}>
              {results.clients.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <Td muted>{r.id}</Td>
                  <Td bold>{r.name}</Td>
                  <Td>{r.company}</Td>
                  <Td>{r.email}</Td>
                  <Td>{r.phone}</Td>
                </tr>
              ))}
            </BaseTable>
          )}
        </TableCard>
      )}

      {active.has('departments') && (
        <TableCard title="Departments" icon="▣" color="var(--accent-green)" count={results.departments.length}>
          {results.departments.length === 0 ? <EmptyRow /> : (
            <BaseTable headers={['ID','Name','Description']}>
              {results.departments.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <Td muted>{r.id}</Td>
                  <Td bold>{r.name}</Td>
                  <Td>{r.description}</Td>
                </tr>
              ))}
            </BaseTable>
          )}
        </TableCard>
      )}

      {active.has('jobLocations') && (
        <TableCard title="Job Locations" icon="◎" color="var(--accent-orange)" count={results.jobLocations.length}>
          {results.jobLocations.length === 0 ? <EmptyRow /> : (
            <BaseTable headers={['ID','Name','City','Country','Type']}>
              {results.jobLocations.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <Td muted>{r.id}</Td>
                  <Td bold>{r.name}</Td>
                  <Td>{r.city}</Td>
                  <Td>{r.country}</Td>
                  <td style={{ padding: '11px 14px' }}><TypeBadge type={r.type} /></td>
                </tr>
              ))}
            </BaseTable>
          )}
        </TableCard>
      )}
    </div>
  )
}

// ── Related Data View — employee-centric relationship cards ───────────────────
function RelatedView({ results, active }: {
  results: { employees: Employee[]; clients: Client[]; departments: Department[]; jobLocations: JobLocation[] }
  active: Set<TableKey>
}) {
  if (results.employees.length === 0) {
    return (
      <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', animation: 'fadeUp 0.35s ease' }}>
        <div style={{ fontSize: '36px', marginBottom: '12px', opacity: 0.3 }}>◈</div>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>No employees matched your filter.</p>
        <p style={{ fontSize: '13px', marginTop: '4px', color: 'var(--text-muted)' }}>Related view is employee-centric — enable Employees and try again.</p>
      </div>
    )
  }

  const otherActive = active.has('departments') || active.has('jobLocations') || active.has('clients')
  if (!otherActive) {
    return (
      <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', animation: 'fadeUp 0.35s ease' }}>
        <div style={{ fontSize: '36px', marginBottom: '12px', opacity: 0.3 }}>⬡</div>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Enable at least one more table to see relationships.</p>
        <p style={{ fontSize: '13px', marginTop: '4px', color: 'var(--text-muted)' }}>Try enabling Departments or Job Locations alongside Employees.</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', animation: 'fadeUp 0.35s ease' }}>
      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 18px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Showing:</span>
        {active.has('employees')    && <span style={{ fontSize: '12px', color: 'var(--accent-cyan)'   }}>◈ Employee</span>}
        {active.has('departments')  && <span style={{ fontSize: '12px', color: 'var(--accent-green)'  }}>▣ Department</span>}
        {active.has('jobLocations') && <span style={{ fontSize: '12px', color: 'var(--accent-orange)' }}>◎ Job Location</span>}
        {active.has('clients')      && <span style={{ fontSize: '12px', color: 'var(--accent-purple)' }}>◇ Clients in scope</span>}
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>{results.employees.length} record{results.employees.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Relationship cards */}
      {results.employees.map(emp => {
        const dept = results.departments.find(d => d.id === emp.departmentId)
        const loc  = results.jobLocations.find(l => l.id === emp.jobLocationId)
        const cols = [
          true,
          active.has('departments'),
          active.has('jobLocations'),
          active.has('clients') && results.clients.length > 0,
        ].filter(Boolean).length

        return (
          <div key={emp.id} style={{
            background: 'var(--bg-card)',
            border: '1px solid rgba(0,212,255,0.1)',
            borderRadius: 'var(--radius-lg)', padding: '22px',
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: '0', alignItems: 'start',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.1)'; e.currentTarget.style.transform = 'translateY(0)' }}>

            {/* Employee column */}
            <div style={{ paddingRight: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: 'var(--accent-cyan)' }}>◈</span>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent-cyan)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Employee</span>
              </div>
              <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginBottom: '4px' }}>{emp.name}</p>
              <p style={{ fontSize: '12px', color: 'var(--accent-cyan)', marginBottom: '6px', fontWeight: 500 }}>{emp.position}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '2px' }}>{emp.email}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.phone}</p>
            </div>

            {/* Department column */}
            {active.has('departments') && (
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '20px', paddingRight: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--accent-green)' }}>▣</span>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent-green)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Department</span>
                </div>
                {dept ? (
                  <>
                    <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginBottom: '4px' }}>{dept.name}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{dept.description}</p>
                  </>
                ) : (
                  <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--border)' }}>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No department assigned</p>
                  </div>
                )}
              </div>
            )}

            {/* Job Location column */}
            {active.has('jobLocations') && (
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '20px', paddingRight: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--accent-orange)' }}>◎</span>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent-orange)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Job Location</span>
                </div>
                {loc ? (
                  <>
                    <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginBottom: '4px' }}>{loc.name}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>{loc.city}, {loc.country}</p>
                    <TypeBadge type={loc.type} />
                  </>
                ) : (
                  <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--border)' }}>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No location assigned</p>
                  </div>
                )}
              </div>
            )}

            {/* Clients column */}
            {active.has('clients') && results.clients.length > 0 && (
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--accent-purple)' }}>◇</span>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent-purple)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Clients</span>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  {results.clients.length} client{results.clients.length !== 1 ? 's' : ''} in scope
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {results.clients.slice(0, 4).map(c => (
                    <div key={c.id} style={{ padding: '6px 10px', background: 'rgba(124,58,237,0.06)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(124,58,237,0.15)' }}>
                      <p style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>{c.name}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.company}</p>
                    </div>
                  ))}
                  {results.clients.length > 4 && (
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic', paddingLeft: '4px' }}>+{results.clients.length - 4} more clients</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Small shared components ───────────────────────────────────────────────────
function TableCard({ title, icon, color, count, children }: { title: string; icon: string; color: string; count: number; children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: `1px solid ${color}20`, borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ color, fontSize: '18px' }}>{icon}</span>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</span>
        <CountBadge count={count} color={color} />
      </div>
      <div style={{ overflowX: 'auto' }}>{children}</div>
    </div>
  )
}

function BaseTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
      <thead>
        <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
          {headers.map(h => <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>)}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}

function Td({ children, muted, bold }: { children: React.ReactNode; muted?: boolean; bold?: boolean }) {
  return <td style={{ padding: '11px 14px', color: muted ? 'var(--text-muted)' : bold ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: bold ? 500 : 400 }}>{children}</td>
}

function EmptyRow() {
  return <div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', fontStyle: 'italic' }}>No matching records</div>
}

// ── Main FilterPage ───────────────────────────────────────────────────────────
export default function FilterPage() {
  const [active, setActive]     = useState<Set<TableKey>>(new Set())
  const [filters, setFilters]   = useState<Filters>(defaultFilters)
  const [loading, setLoading]   = useState(false)
  const [searched, setSearched] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('default')
  const [results, setResults]   = useState<{
    employees: Employee[]; clients: Client[]
    departments: Department[]; jobLocations: JobLocation[]
  }>({ employees: [], clients: [], departments: [], jobLocations: [] })

  const toggleTable = (key: TableKey) => {
    setActive(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n })
    setSearched(false)
  }

  const updateFilter = <T extends TableKey>(table: T, field: keyof Filters[T], val: string) =>
    setFilters(prev => ({ ...prev, [table]: { ...prev[table], [field]: val } }))

  const handleSearch = async () => {
    if (active.size === 0) return
    setLoading(true); setSearched(false)
    try {
      const [eR, cR, dR, lR] = await Promise.allSettled([
        active.has('employees')    ? getEmployees()    : Promise.resolve({ data: [] }),
        active.has('clients')      ? getClients()      : Promise.resolve({ data: [] }),
        active.has('departments')  ? getDepartments()  : Promise.resolve({ data: [] }),
        active.has('jobLocations') ? getJobLocations() : Promise.resolve({ data: [] }),
      ])
      const f = filters
      setResults({
        employees:    (eR.status === 'fulfilled' ? eR.value.data : []).filter((e: Employee) =>
          matchStr(e.name, f.employees.name) && matchStr(e.position, f.employees.position) && matchStr(e.email, f.employees.email)),
        clients:      (cR.status === 'fulfilled' ? cR.value.data : []).filter((c: Client) =>
          matchStr(c.name, f.clients.name) && matchStr(c.company, f.clients.company) && matchStr(c.email, f.clients.email)),
        departments:  (dR.status === 'fulfilled' ? dR.value.data : []).filter((d: Department) =>
          matchStr(d.name, f.departments.name) && matchStr(d.description, f.departments.description)),
        jobLocations: (lR.status === 'fulfilled' ? lR.value.data : []).filter((l: JobLocation) =>
          matchStr(l.name, f.jobLocations.name) && matchStr(l.city, f.jobLocations.city) && matchStr(l.country, f.jobLocations.country) && matchStr(l.type, f.jobLocations.type)),
      })
      setSearched(true)
      setViewMode('default') // always reset to default view on new search
    } finally { setLoading(false) }
  }

  const handleReset = () => {
    setFilters(defaultFilters)
    setResults({ employees: [], clients: [], departments: [], jobLocations: [] })
    setSearched(false)
    setActive(new Set())
    setViewMode('default')
  }

  const totalResults  = Object.values(results).reduce((a, arr) => a + arr.length, 0)
  const canShowRelated = active.has('employees') && active.size > 1

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeUp 0.5s ease' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Advanced</p>
          <h1 style={{ fontSize: '34px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Filter & <span style={{ color: 'var(--accent-cyan)' }}>Search</span>
          </h1>
          <p style={{ marginTop: '6px', color: 'var(--text-secondary)', fontSize: '14px' }}>
            Enable tables, apply filters, then choose how to view your results.
          </p>
        </div>

        {/* Table toggle pills */}
        <div style={{ marginBottom: '28px' }}>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
            Step 1 — Enable tables
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {tableConfig.map(t => {
              const on = active.has(t.key)
              return (
                <button key={t.key} onClick={() => toggleTable(t.key)} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '10px 22px', borderRadius: '999px',
                  fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.2s',
                  background: on ? `${t.color}18` : 'var(--bg-card)',
                  color:      on ? t.color : 'var(--text-muted)',
                  border:     on ? `1px solid ${t.color}45` : '1px solid var(--border)',
                  transform:  on ? 'translateY(-1px)' : 'translateY(0)',
                  boxShadow:  on ? `0 4px 16px ${t.color}12` : 'none',
                }}>
                  <span>{t.icon}</span>
                  {t.label}
                  <span style={{ fontSize: '10px', padding: '1px 7px', borderRadius: '999px', background: on ? `${t.color}25` : 'rgba(255,255,255,0.05)', color: on ? t.color : 'var(--text-muted)', fontWeight: 700 }}>
                    {on ? 'ON' : 'OFF'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Filter panels */}
        {active.size > 0 && (
          <>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
              Step 2 — Set filters (leave blank to match all)
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px', marginBottom: '28px' }}>

              {active.has('employees') && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 'var(--radius-lg)', padding: '20px', animation: 'fadeUp 0.25s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <span style={{ color: 'var(--accent-cyan)' }}>◈</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--accent-cyan)' }}>Employees</h3>
                  </div>
                  {(['name','position','email'] as const).map(f => (
                    <div key={f} style={{ marginBottom: '10px' }}>
                      <label style={labelStyle}>{f}</label>
                      <input value={filters.employees[f]} onChange={e => updateFilter('employees', f, e.target.value)} placeholder={`Filter by ${f}...`} style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
                        onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                    </div>
                  ))}
                </div>
              )}

              {active.has('clients') && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 'var(--radius-lg)', padding: '20px', animation: 'fadeUp 0.25s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <span style={{ color: 'var(--accent-purple)' }}>◇</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--accent-purple)' }}>Clients</h3>
                  </div>
                  {(['name','company','email'] as const).map(f => (
                    <div key={f} style={{ marginBottom: '10px' }}>
                      <label style={labelStyle}>{f}</label>
                      <input value={filters.clients[f]} onChange={e => updateFilter('clients', f, e.target.value)} placeholder={`Filter by ${f}...`} style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
                        onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                    </div>
                  ))}
                </div>
              )}

              {active.has('departments') && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-lg)', padding: '20px', animation: 'fadeUp 0.25s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <span style={{ color: 'var(--accent-green)' }}>▣</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--accent-green)' }}>Departments</h3>
                  </div>
                  {(['name','description'] as const).map(f => (
                    <div key={f} style={{ marginBottom: '10px' }}>
                      <label style={labelStyle}>{f}</label>
                      <input value={filters.departments[f]} onChange={e => updateFilter('departments', f, e.target.value)} placeholder={`Filter by ${f}...`} style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'var(--accent-green)'}
                        onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                    </div>
                  ))}
                </div>
              )}

              {active.has('jobLocations') && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-lg)', padding: '20px', animation: 'fadeUp 0.25s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <span style={{ color: 'var(--accent-orange)' }}>◎</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--accent-orange)' }}>Job Locations</h3>
                  </div>
                  {(['name','city','country'] as const).map(f => (
                    <div key={f} style={{ marginBottom: '10px' }}>
                      <label style={labelStyle}>{f}</label>
                      <input value={filters.jobLocations[f]} onChange={e => updateFilter('jobLocations', f, e.target.value)} placeholder={`Filter by ${f}...`} style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'var(--accent-orange)'}
                        onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                    </div>
                  ))}
                  <div>
                    <label style={labelStyle}>Type</label>
                    <select value={filters.jobLocations.type} onChange={e => updateFilter('jobLocations', 'type', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}
                      onFocus={e => e.target.style.borderColor = 'var(--accent-orange)'}
                      onBlur={e  => e.target.style.borderColor = 'var(--border)'}>
                      <option value="">All types</option>
                      <option value="OFFICE">Office</option>
                      <option value="REMOTE">Remote</option>
                      <option value="HYBRID">Hybrid</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Step 3 — Search & Reset */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '40px', alignItems: 'center' }}>
          {active.size > 0 && (
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginRight: '4px' }}>
              Step 3 —
            </p>
          )}
          <button onClick={handleSearch} disabled={loading || active.size === 0} style={{
            padding: '13px 32px',
            background: active.size === 0 ? 'var(--bg-card)' : 'var(--accent-cyan)',
            color: active.size === 0 ? 'var(--text-muted)' : '#000',
            border: active.size === 0 ? '1px solid var(--border)' : 'none',
            borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700,
            cursor: active.size === 0 ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            {loading
              ? <><span style={{ display: 'inline-block', animation: 'spin 0.8s linear infinite' }}>⟳</span> Searching...</>
              : active.size === 0 ? '← Enable a table first'
              : `⬡ Search ${active.size} table${active.size > 1 ? 's' : ''}`}
          </button>
          {(active.size > 0 || searched) && (
            <button onClick={handleReset} style={{ padding: '13px 24px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--text-secondary)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
              ✕ Reset All
            </button>
          )}
        </div>

        {/* Results area */}
        {searched && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>

            {/* Summary bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', marginBottom: '20px', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Results:</span>
              {tableConfig.filter(t => active.has(t.key)).map(t => (
                <span key={t.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <span style={{ color: t.color }}>{t.icon}</span>
                  {t.label}
                  <CountBadge count={(results[t.key] as unknown[]).length} color={t.color} />
                </span>
              ))}
              <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Total: {totalResults}
              </span>
            </div>

            {/* ── VIEW MODE TOGGLE BUTTONS ── */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '28px', alignItems: 'center' }}>
              {/* Default button */}
              <button onClick={() => setViewMode('default')} style={{
                padding: '10px 28px', borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700,
                cursor: 'pointer', transition: 'all 0.2s',
                background: viewMode === 'default' ? 'var(--accent-cyan)' : 'var(--bg-card)',
                color:      viewMode === 'default' ? '#000' : 'var(--text-secondary)',
                border:     viewMode === 'default' ? 'none' : '1px solid var(--border)',
                boxShadow:  viewMode === 'default' ? '0 4px 16px rgba(0,212,255,0.2)' : 'none',
              }}>
                ☰ Default
              </button>

              {/* Related Data button */}
              <button
                onClick={() => canShowRelated && setViewMode('related')}
                title={!canShowRelated ? 'Enable Employees + at least one other table to see related data' : ''}
                style={{
                  padding: '10px 28px', borderRadius: 'var(--radius-sm)',
                  fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700,
                  cursor: canShowRelated ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s',
                  background: viewMode === 'related' ? 'var(--accent-purple)' : 'var(--bg-card)',
                  color:      viewMode === 'related' ? '#fff' : canShowRelated ? 'var(--text-secondary)' : 'var(--text-muted)',
                  border:     viewMode === 'related' ? 'none' : `1px solid ${canShowRelated ? 'var(--border)' : 'rgba(255,255,255,0.05)'}`,
                  opacity:    canShowRelated ? 1 : 0.5,
                  boxShadow:  viewMode === 'related' ? '0 4px 16px rgba(124,58,237,0.2)' : 'none',
                }}>
                ⬡ Related Data
              </button>

              {/* Hint when related is disabled */}
              {!canShowRelated && (
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Enable Employees + one more table for related view
                </span>
              )}
            </div>

            {/* Render correct view */}
            {viewMode === 'default'
              ? <DefaultView results={results} active={active} />
              : <RelatedView results={results} active={active} />
            }
          </div>
        )}

        {/* Empty states */}
        {!searched && !loading && active.size === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', animation: 'fadeIn 0.5s ease' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.2 }}>⬡</div>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Enable tables above to start searching.</p>
            <p style={{ fontSize: '13px', marginTop: '6px', color: 'var(--text-muted)' }}>
              Single table → Default view &nbsp;|&nbsp; Employees + others → Related Data view available
            </p>
          </div>
        )}

        {!searched && !loading && active.size > 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', animation: 'fadeIn 0.3s ease' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{active.size}</span> table{active.size > 1 ? 's' : ''} enabled — set filters and click Search.
            </p>
          </div>
        )}

      </main>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}