import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Modal from '../components/Modal'
import { getAllUsers, deleteUser, resetUserPassword } from '../services/api'

interface User {
  id: number
  name: string
  email: string
  role: string
}

export default function AdminUserManagementPage() {
  const [users,   setUsers]   = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Reset password modal
  const [resetModal,    setResetModal]    = useState(false)
  const [selectedUser,  setSelectedUser]  = useState<User | null>(null)
  const [newPassword,   setNewPassword]   = useState('')
  const [resetting,     setResetting]     = useState(false)

  const load = async () => {
    try {
      const res = await getAllUsers()
      setUsers(res.data)
    } catch { setUsers([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (user: User) => {
    if (!confirm(`Delete user "${user.name}" (${user.email})? This cannot be undone.`)) return
    try {
      await deleteUser(user.id)
      setMsg({ text: `User "${user.name}" deleted successfully.`, type: 'success' })
      load()
    } catch {
      setMsg({ text: 'Failed to delete user.', type: 'error' })
    }
    setTimeout(() => setMsg(null), 4000)
  }

  const openResetModal = (user: User) => {
    setSelectedUser(user)
    setNewPassword('')
    setResetModal(true)
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUser || !newPassword) return
    setResetting(true)
    try {
      await resetUserPassword(selectedUser.id, newPassword)
      setMsg({ text: `Password reset for "${selectedUser.name}".`, type: 'success' })
      setResetModal(false)
    } catch {
      setMsg({ text: 'Failed to reset password.', type: 'error' })
    }
    setResetting(false)
    setTimeout(() => setMsg(null), 4000)
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px',
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
    fontSize: '14px', outline: 'none', transition: 'border 0.2s',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', marginBottom: '7px', fontSize: '12px',
    fontFamily: 'var(--font-display)', fontWeight: 600,
    color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase',
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px', animation: 'fadeUp 0.5s ease' }}>
          <div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Admin</p>
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
              Manage <span style={{ color: 'var(--accent-purple)' }}>Users</span>
            </h1>
            <p style={{ marginTop: '4px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              {users.length} registered user{users.length !== 1 ? 's' : ''} — CEOs and team members
            </p>
          </div>
          {/* Stats */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ padding: '16px 24px', background: 'var(--bg-card)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <p style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-purple)', fontFamily: 'var(--font-display)' }}>{users.length}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: '2px' }}>Total Users</p>
            </div>
          </div>
        </div>

        {/* Message */}
        {msg && (
          <div style={{ marginBottom: '20px', padding: '12px 16px', borderRadius: 'var(--radius-sm)', background: msg.type === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${msg.type === 'success' ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`, color: msg.type === 'success' ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '13px' }}>
            {msg.text}
          </div>
        )}

        {/* Search */}
        <div style={{ marginBottom: '20px' }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            style={{ ...inputStyle, maxWidth: '400px' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
            onBlur={e  => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '28px', marginBottom: '12px', animation: 'pulse-glow 2s infinite', color: 'var(--accent-purple)' }}>◎</div>
            Loading users...
          </div>
        ) : (
          <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                    {['ID', 'Name', 'Email', 'Role', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '14px 18px', textAlign: h === 'Actions' ? 'right' : 'left', fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>No users found</td></tr>
                  ) : filtered.map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td style={{ padding: '14px 18px', fontSize: '14px', color: 'var(--text-muted)' }}>{user.id}</td>
                      <td style={{ padding: '14px 18px', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {/* Avatar initials */}
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)' }}>{user.name?.charAt(0).toUpperCase()}</span>
                          </div>
                          {user.name}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px', fontSize: '14px', color: 'var(--text-secondary)' }}>{user.email}</td>
                      <td style={{ padding: '14px 18px' }}>
                        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.04em', background: 'rgba(0,212,255,0.08)', color: 'var(--accent-cyan)', border: '1px solid rgba(0,212,255,0.2)' }}>
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          {/* Reset Password */}
                          <button onClick={() => openResetModal(user)} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: 'var(--accent-orange)', fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>
                            Reset Password
                          </button>
                          {/* Delete */}
                          <button onClick={() => handleDelete(user)} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: 'var(--accent-red)', fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Reset Password Modal */}
      <Modal title={`Reset Password — ${selectedUser?.name}`} isOpen={resetModal} onClose={() => setResetModal(false)}>
        <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Set a new password for <strong style={{ color: 'var(--text-primary)' }}>{selectedUser?.email}</strong>. They will need to use this password to login.
          </p>
          <div>
            <label style={labelStyle}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              required
              minLength={6}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
              onBlur={e  => e.target.style.borderColor = 'var(--border)'}
            />
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Minimum 6 characters</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" disabled={resetting} style={{ flex: 1, padding: '12px', background: 'var(--accent-purple)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, cursor: resetting ? 'not-allowed' : 'pointer', opacity: resetting ? 0.7 : 1 }}>
              {resetting ? 'Resetting...' : 'Reset Password'}
            </button>
            <button type="button" onClick={() => setResetModal(false)} style={{ flex: 1, padding: '12px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}