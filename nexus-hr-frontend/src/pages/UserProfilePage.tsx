import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { getUserProfile, updateUserProfile } from '../services/api'

interface UserProfile { id: number; name: string; email: string; role: string }

export default function UserProfilePage() {
  const [profile, setProfile]   = useState<UserProfile | null>(null)
  const [loading, setLoading]   = useState(true)
  const [editing, setEditing]   = useState(false)
  const [saving,  setSaving]    = useState(false)
  const [msg,     setMsg]       = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const [form, setForm] = useState({
    name: '', email: '',
    currentPassword: '', newPassword: '', confirmPassword: '',
  })

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getUserProfile()
        setProfile(res.data)
        setForm(f => ({ ...f, name: res.data.name, email: res.data.email }))
        // Update localStorage name too
        localStorage.setItem('name', res.data.name)
      } catch {
        setMsg({ text: 'Failed to load profile.', type: 'error' })
      } finally { setLoading(false) }
    }
    load()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setMsg({ text: 'New passwords do not match.', type: 'error' }); return
    }
    if (!form.currentPassword) {
      setMsg({ text: 'Current password is required to save changes.', type: 'error' }); return
    }
    setSaving(true); setMsg(null)
    try {
      const res = await updateUserProfile({
        name: form.name,
        email: form.email,
        currentPassword: form.currentPassword,
        newPassword: form.newPassword || null,
      })
      setProfile(res.data)
      localStorage.setItem('name', res.data.name)
      setEditing(false)
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }))
      setMsg({ text: 'Profile updated successfully!', type: 'success' })
      setTimeout(() => setMsg(null), 4000)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      setMsg({ text: error?.response?.data?.message ?? 'Update failed. Check your current password.', type: 'error' })
    } finally { setSaving(false) }
  }

  const inputStyle = (accentColor: string): React.CSSProperties => ({
    width: '100%', padding: '11px 14px',
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
    fontSize: '14px', outline: 'none', transition: 'border 0.2s',
    // store accent for focus handler
    ...(accentColor ? {} : {}),
  })
  const labelStyle: React.CSSProperties = {
    display: 'block', marginBottom: '7px', fontSize: '12px',
    fontFamily: 'var(--font-display)', fontWeight: 600,
    color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase',
  }

  if (loading) return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '28px', marginBottom: '12px', color: 'var(--accent-cyan)', animation: 'pulse-glow 2s infinite' }}>◎</div>
          Loading profile...
        </div>
      </main>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>

        {/* Header */}
        <div style={{ marginBottom: '40px', animation: 'fadeUp 0.5s ease' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Account</p>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>My Profile</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', maxWidth: '860px' }}>

          {/* Avatar Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 'var(--radius-lg)', padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', animation: 'fadeUp 0.5s ease' }}>
            {/* Avatar circle with initials */}
            <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(0,212,255,0.1)', border: '3px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(0,212,255,0.15)' }}>
              <span style={{ fontSize: '38px', fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {profile?.name?.charAt(0).toUpperCase() ?? 'U'}
              </span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>{profile?.name}</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{profile?.email}</p>
              <div style={{ marginTop: '10px', display: 'inline-block', padding: '3px 12px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '999px' }}>
                <span style={{ fontSize: '10px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.06em' }}>USER</span>
              </div>
            </div>
            <button onClick={() => { setEditing(!editing); setMsg(null) }} style={{ width: '100%', padding: '10px', background: editing ? 'rgba(239,68,68,0.08)' : 'rgba(0,212,255,0.08)', border: `1px solid ${editing ? 'rgba(239,68,68,0.3)' : 'rgba(0,212,255,0.3)'}`, borderRadius: 'var(--radius-sm)', color: editing ? 'var(--accent-red)' : 'var(--accent-cyan)', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>
              {editing ? '✕ Cancel Editing' : '✎ Edit Profile'}
            </button>
          </div>

          {/* Info / Edit Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px', animation: 'fadeUp 0.5s ease 0.1s both' }}>

            {/* Success / Error message */}
            {msg && (
              <div style={{ marginBottom: '20px', padding: '12px 16px', borderRadius: 'var(--radius-sm)', background: msg.type === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${msg.type === 'success' ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`, color: msg.type === 'success' ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '13px' }}>
                {msg.text}
              </div>
            )}

            {!editing ? (
              /* View mode */
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>Account Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: 'Full Name',  value: profile?.name  ?? '—' },
                    { label: 'Email',      value: profile?.email ?? '—' },
                    { label: 'Role',       value: 'User'               },
                    { label: 'Account ID', value: `#${profile?.id ?? '—'}` },
                  ].map(row => (
                    <div key={row.label} style={{ padding: '13px 16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{row.label}</span>
                      <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>{row.value}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '24px', padding: '14px 16px', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.12)', borderRadius: 'var(--radius-sm)' }}>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Click <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Edit Profile</span> to update your name, email or password.
                  </p>
                </div>
              </>
            ) : (
              /* Edit mode */
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>Edit Profile</h3>
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* Name */}
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required style={inputStyle('cyan')}
                      onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
                      onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                  </div>

                  {/* Email */}
                  <div>
                    <label style={labelStyle}>Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required style={inputStyle('cyan')}
                      onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
                      onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                  </div>

                  {/* Divider */}
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Password</p>
                  </div>

                  {/* Current password — always required */}
                  <div>
                    <label style={labelStyle}>Current Password <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                    <input type="password" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })} placeholder="Required to save any changes" style={inputStyle('cyan')}
                      onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
                      onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                  </div>

                  {/* New password — optional */}
                  <div>
                    <label style={labelStyle}>New Password <span style={{ color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                    <input type="password" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} placeholder="Leave blank to keep current password" style={inputStyle('cyan')}
                      onFocus={e => e.target.style.borderColor = 'var(--accent-cyan)'}
                      onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
                  </div>

                  {/* Confirm new password */}
                  {form.newPassword && (
                    <div>
                      <label style={labelStyle}>Confirm New Password</label>
                      <input type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat new password" style={{ ...inputStyle('cyan'), borderColor: form.confirmPassword && form.confirmPassword !== form.newPassword ? 'var(--accent-red)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = form.confirmPassword !== form.newPassword ? 'var(--accent-red)' : 'var(--accent-cyan)'}
                        onBlur={e  => e.target.style.borderColor = form.confirmPassword !== form.newPassword ? 'var(--accent-red)' : 'var(--border)'} />
                      {form.confirmPassword && form.confirmPassword !== form.newPassword && (
                        <p style={{ fontSize: '12px', color: 'var(--accent-red)', marginTop: '4px' }}>Passwords do not match</p>
                      )}
                    </div>
                  )}

                  {/* Submit */}
                  <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                    <button type="submit" disabled={saving} style={{ flex: 1, padding: '12px', background: 'var(--accent-cyan)', color: '#000', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, transition: 'all 0.2s' }}>
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={() => { setEditing(false); setMsg(null) }} style={{ flex: 1, padding: '12px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}