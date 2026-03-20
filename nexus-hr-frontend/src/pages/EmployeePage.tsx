import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '../services/api'

interface Employee {
  id?: number
  name: string
  email: string
  phone: string
  position: string
  departmentId?: number
}

const empty: Employee = { name: '', email: '', phone: '', position: '' }

export default function EmployeePage() {
  const [data, setData] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [form, setForm] = useState<Employee>(empty)
  const [search, setSearch] = useState('')

  const load = async () => {
    try { const res = await getEmployees(); setData(res.data) }
    catch { setData([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setEditing(null); setForm(empty); setModalOpen(true) }
  const openEdit = (row: Employee) => { setEditing(row); setForm(row); setModalOpen(true) }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing?.id) await updateEmployee(editing.id, form)
      else await createEmployee(form)
      setModalOpen(false); load()
    } catch { alert('Operation failed. Check the backend.') }
  }

  const handleDelete = async (row: Employee) => {
    if (!confirm(`Delete ${row.name}?`)) return
    try { await deleteEmployee(row.id!); load() }
    catch { alert('Delete failed.') }
  }

  const filtered = data.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase()) ||
    e.position?.toLowerCase().includes(search.toLowerCase())
  )

  const inputStyle = { width: '100%', padding: '11px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }
  const labelStyle = { display: 'block' as const, marginBottom: '7px', fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600 as const, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px' }}>
          <div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Management</p>
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Employees</h1>
            <p style={{ marginTop: '4px', color: 'var(--text-secondary)', fontSize: '14px' }}>{data.length} total records</p>
          </div>
          <button onClick={openAdd} style={{ padding: '12px 24px', background: 'var(--accent-cyan)', color: '#000', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>
            + Add Employee
          </button>
        </div>

        {/* Search */}
        <div style={{ marginBottom: '20px' }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employees..." style={{ ...inputStyle, maxWidth: '360px' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </div>

        <DataTable
          columns={[
            { key: 'name',     label: 'Name'     },
            { key: 'email',    label: 'Email'    },
            { key: 'phone',    label: 'Phone'    },
            { key: 'position', label: 'Position' },
          ]}
          data={filtered}
          isLoading={loading}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      </main>

      <Modal title={editing ? 'Edit Employee' : 'Add Employee'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {(['name','email','phone','position'] as const).map(field => (
            <div key={field}>
              <label style={labelStyle}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input
                type={field === 'email' ? 'email' : 'text'}
                value={form[field]} required
                onChange={e => setForm({ ...form, [field]: e.target.value })}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" style={{ flex: 1, padding: '12px', background: 'var(--accent-cyan)', color: '#000', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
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