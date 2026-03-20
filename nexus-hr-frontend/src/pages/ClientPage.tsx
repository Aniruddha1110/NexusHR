import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import { getClients, createClient, updateClient, deleteClient } from '../services/api'

interface Client { id?: number; name: string; email: string; phone: string; company: string }
const empty: Client = { name: '', email: '', phone: '', company: '' }

export default function ClientPage() {
  const [data, setData] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [form, setForm] = useState<Client>(empty)
  const [search, setSearch] = useState('')

  const load = async () => {
    try { const res = await getClients(); setData(res.data) }
    catch { setData([]) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(empty); setModalOpen(true) }
  const openEdit = (row: Client) => { setEditing(row); setForm(row); setModalOpen(true) }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing?.id) await updateClient(editing.id, form)
      else await createClient(form)
      setModalOpen(false); load()
    } catch { alert('Operation failed.') }
  }
  const handleDelete = async (row: Client) => {
    if (!confirm(`Delete ${row.name}?`)) return
    try { await deleteClient(row.id!); load() } catch { alert('Delete failed.') }
  }

  const filtered = data.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.toLowerCase().includes(search.toLowerCase())
  )

  const inputStyle = { width: '100%', padding: '11px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }
  const labelStyle = { display: 'block' as const, marginBottom: '7px', fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600 as const, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px' }}>
          <div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Management</p>
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Clients</h1>
            <p style={{ marginTop: '4px', color: 'var(--text-secondary)', fontSize: '14px' }}>{data.length} total records</p>
          </div>
          <button onClick={openAdd} style={{ padding: '12px 24px', background: 'var(--accent-purple)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
            + Add Client
          </button>
        </div>
        <div style={{ marginBottom: '20px' }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..." style={{ ...inputStyle, maxWidth: '360px' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </div>
        <DataTable columns={[{ key: 'name', label: 'Name' }, { key: 'company', label: 'Company' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' }]}
          data={filtered} isLoading={loading} onEdit={openEdit} onDelete={handleDelete} />
      </main>

      <Modal title={editing ? 'Edit Client' : 'Add Client'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {(['name', 'company', 'email', 'phone'] as const).map(field => (
            <div key={field}>
              <label style={labelStyle}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input type={field === 'email' ? 'email' : 'text'} value={form[field]} required onChange={e => setForm({ ...form, [field]: e.target.value })} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
          ))}
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" style={{ flex: 1, padding: '12px', background: 'var(--accent-purple)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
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