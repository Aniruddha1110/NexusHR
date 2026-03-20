import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import { getJobLocations, createJobLocation, updateJobLocation, deleteJobLocation } from '../services/api'

interface JobLocation { id?: number; name: string; city: string; country: string; type: string }
const empty: JobLocation = { name: '', city: '', country: '', type: 'OFFICE' }

export default function JobLocationPage() {
  const [data, setData] = useState<JobLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<JobLocation | null>(null)
  const [form, setForm] = useState<JobLocation>(empty)
  const [search, setSearch] = useState('')

  const load = async () => {
    try { const res = await getJobLocations(); setData(res.data) }
    catch { setData([]) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(empty); setModalOpen(true) }
  const openEdit = (row: JobLocation) => { setEditing(row); setForm(row); setModalOpen(true) }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing?.id) await updateJobLocation(editing.id, form)
      else await createJobLocation(form)
      setModalOpen(false); load()
    } catch { alert('Operation failed.') }
  }
  const handleDelete = async (row: JobLocation) => {
    if (!confirm(`Delete ${row.name}?`)) return
    try { await deleteJobLocation(row.id!); load() } catch { alert('Delete failed.') }
  }

  const filtered = data.filter(l =>
    l.name?.toLowerCase().includes(search.toLowerCase()) ||
    l.city?.toLowerCase().includes(search.toLowerCase()) ||
    l.country?.toLowerCase().includes(search.toLowerCase())
  )

  const inputStyle = { width: '100%', padding: '11px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }
  const labelStyle = { display: 'block' as const, marginBottom: '7px', fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600 as const, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }

  const typeBadge = (type: string) => ({
    OFFICE: { bg: 'rgba(0,212,255,0.1)', color: 'var(--accent-cyan)', border: 'rgba(0,212,255,0.25)' },
    REMOTE: { bg: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)', border: 'rgba(16,185,129,0.25)' },
    HYBRID: { bg: 'rgba(245,158,11,0.1)', color: 'var(--accent-orange)', border: 'rgba(245,158,11,0.25)' },
  }[type] ?? { bg: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: 'var(--border)' })

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px' }}>
          <div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Management</p>
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Job Locations</h1>
            <p style={{ marginTop: '4px', color: 'var(--text-secondary)', fontSize: '14px' }}>{data.length} total records</p>
          </div>
          <button onClick={openAdd} style={{ padding: '12px 24px', background: 'var(--accent-orange)', color: '#000', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
            + Add Location
          </button>
        </div>
        <div style={{ marginBottom: '20px' }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search locations..." style={{ ...inputStyle, maxWidth: '360px' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-orange)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </div>
        <DataTable
          columns={[
            { key: 'name',    label: 'Name'    },
            { key: 'city',    label: 'City'    },
            { key: 'country', label: 'Country' },
            { key: 'type',    label: 'Type',   render: (row) => {
              const s = typeBadge(row.type)
              return <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.04em', background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>{row.type}</span>
            }},
          ]}
          data={filtered} isLoading={loading} onEdit={openEdit} onDelete={handleDelete}
        />
      </main>

      <Modal title={editing ? 'Edit Location' : 'Add Location'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {(['name', 'city', 'country'] as const).map(field => (
            <div key={field}>
              <label style={labelStyle}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input type="text" value={form[field]} required onChange={e => setForm({ ...form, [field]: e.target.value })} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent-orange)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
          ))}
          <div>
            <label style={labelStyle}>Type</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="OFFICE">Office</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" style={{ flex: 1, padding: '12px', background: 'var(--accent-orange)', color: '#000', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
              {editing ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '12px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}