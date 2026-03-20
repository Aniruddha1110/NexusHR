import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getAdminProfileFull, updateAdminProfile, uploadAdminImage } from '../services/api'

interface AdminProfile { id?: number; name: string; email: string; role: string; imageBase64?: string }

const sideNav = [
  { label: 'Dashboard',     path: '/admin',          icon: '⬡' },
  { label: 'Profile',       path: '/admin/profile',  icon: '◈', active: true },
  { label: 'Employees',     path: '/employees',      icon: '◇' },
  { label: 'Clients',       path: '/clients',        icon: '▣' },
  { label: 'Departments',   path: '/departments',    icon: '◎' },
  { label: 'Job Locations', path: '/job-locations',  icon: '◉' },
]

export default function AdminProfilePage() {
  const [profile,   setProfile]   = useState<AdminProfile | null>(null)
  const [loading,   setLoading]   = useState(true)
  const [editing,   setEditing]   = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({ name: '', email: '', currentPassword: '', newPassword: '', confirmPassword: '' })

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAdminProfileFull()
        setProfile(res.data)
        setForm(f => ({ ...f, name: res.data.name, email: res.data.email }))
        localStorage.setItem('name', res.data.name)
      } catch { setMsg({ text: 'Failed to load profile.', type: 'error' }) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    setUploading(true); setMsg(null)
    try {
      const fd = new FormData(); fd.append('image', file)
      const res = await uploadAdminImage(fd)
      setProfile(res.data)
      setMsg({ text: 'Photo updated successfully!', type: 'success' })
      setTimeout(() => setMsg(null), 3000)
    } catch { setMsg({ text: 'Image upload failed.', type: 'error' }) }
    finally { setUploading(false) }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPassword && form.newPassword !== form.confirmPassword) { setMsg({ text: 'New passwords do not match.', type: 'error' }); return }
    if (!form.currentPassword) { setMsg({ text: 'Current password is required.', type: 'error' }); return }
    setSaving(true); setMsg(null)
    try {
      const res = await updateAdminProfile({ name: form.name, email: form.email, currentPassword: form.currentPassword, newPassword: form.newPassword || null })
      setProfile(res.data)
      localStorage.setItem('name', res.data.name)
      setEditing(false)
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }))
      setMsg({ text: 'Profile updated successfully!', type: 'success' })
      setTimeout(() => setMsg(null), 4000)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } }
      setMsg({ text: e?.response?.data?.message ?? 'Update failed. Check your current password.', type: 'error' })
    } finally { setSaving(false) }
  }

  const inp: React.CSSProperties = { width: '100%', padding: '11px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', transition: 'border 0.2s' }
  const lbl: React.CSSProperties = { display: 'block', marginBottom: '7px', fontSize: '12px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '28px', marginBottom: '12px', color: 'var(--accent-purple)', animation: 'pulse-glow 2s infinite' }}>◎</div>
        Loading profile...
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <aside style={{ width: '240px', minHeight: '100vh', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '28px 16px', position: 'fixed', top: 0, left: 0, zIndex: 100 }}>
        <div style={{ padding: '0 12px 32px', borderBottom: '1px solid var(--border)', marginBottom: '24px' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--accent-purple)', letterSpacing: '-0.03em' }}>Nexus<span style={{ color: 'var(--text-primary)' }}>HR</span></span>
          <div style={{ marginTop: '8px', display: 'inline-block', padding: '3px 10px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '999px' }}>
            <span style={{ fontSize: '10px', color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.08em' }}>ADMIN</span>
          </div>
        </div>
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {sideNav.map(item => (
            <Link key={item.path} to={item.path} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 500, color: (item as { active?: boolean }).active ? 'var(--accent-purple)' : 'var(--text-secondary)', background: (item as { active?: boolean }).active ? 'rgba(124,58,237,0.08)' : 'transparent', border: (item as { active?: boolean }).active ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent', textDecoration: 'none', transition: 'all 0.2s' }}>
              <span style={{ fontSize: '16px' }}>{item.icon}</span>{item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main style={{ flex: 1, marginLeft: '240px', padding: '40px 48px' }}>
        <div style={{ marginBottom: '40px' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>Settings</p>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Admin Profile</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', maxWidth: '860px' }}>
          {/* Avatar Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 'var(--radius-lg)', padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', animation: 'fadeUp 0.5s ease' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ width: '110px', height: '110px', borderRadius: '50%', border: '3px solid rgba(124,58,237,0.4)', overflow: 'hidden', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(124,58,237,0.2)' }}>
                {profile?.imageBase64
                  ? <img src={profile.imageBase64} alt="Admin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: '44px', color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontWeight: 800 }}>{profile?.name?.charAt(0).toUpperCase() ?? 'A'}</span>}
              </div>
              <button onClick={() => fileRef.current?.click()} style={{ position: 'absolute', bottom: 0, right: 0, width: '34px', height: '34px', borderRadius: '50%', background: 'var(--accent-purple)', border: '3px solid var(--bg-card)', color: '#fff', fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {uploading ? '⟳' : '✎'}
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>{profile?.name}</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{profile?.email}</p>
              <div style={{ marginTop: '10px', display: 'inline-block', padding: '3px 12px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '999px' }}>
                <span style={{ fontSize: '10px', color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.06em' }}>ADMIN</span>
              </div>
            </div>
            <button onClick={() => fileRef.current?.click()} disabled={uploading} style={{ width: '100%', padding: '10px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
              {uploading ? '⟳ Uploading...' : '⬆ Change Photo'}
            </button>
            <button onClick={() => { setEditing(!editing); setMsg(null) }} style={{ width: '100%', padding: '10px', background: editing ? 'rgba(239,68,68,0.08)' : 'rgba(124,58,237,0.08)', border: `1px solid ${editing ? 'rgba(239,68,68,0.3)' : 'rgba(124,58,237,0.3)'}`, borderRadius: 'var(--radius-sm)', color: editing ? 'var(--accent-red)' : 'var(--accent-purple)', fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
              {editing ? '✕ Cancel Editing' : '✎ Edit Profile'}
            </button>
            {msg && <div style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: msg.type === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${msg.type === 'success' ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`, color: msg.type === 'success' ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '12px', textAlign: 'center' }}>{msg.text}</div>}
          </div>

          {/* Info/Edit Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px', animation: 'fadeUp 0.5s ease 0.1s both' }}>
            {!editing ? (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>Account Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[{ label: 'Full Name', value: profile?.name ?? '—' }, { label: 'Email', value: profile?.email ?? '—' }, { label: 'Role', value: profile?.role ?? 'ADMIN' }, { label: 'Account ID', value: `#${profile?.id ?? '—'}` }].map(row => (
                    <div key={row.label} style={{ padding: '13px 16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{row.label}</span>
                      <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>{row.value}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '24px', padding: '14px 16px', background: 'rgba(124,58,237,0.04)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 'var(--radius-sm)' }}>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Click <span style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>Edit Profile</span> to update your details. Profile photo is saved for this session.</p>
                </div>
              </>
            ) : (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>Edit Profile</h3>
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div><label style={lbl}>Full Name</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required style={inp} onFocus={e => e.target.style.borderColor='var(--accent-purple)'} onBlur={e => e.target.style.borderColor='var(--border)'} /></div>
                  <div><label style={lbl}>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required style={inp} onFocus={e => e.target.style.borderColor='var(--accent-purple)'} onBlur={e => e.target.style.borderColor='var(--border)'} /></div>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Password</p>
                  </div>
                  <div><label style={lbl}>Current Password <span style={{ color: 'var(--accent-red)' }}>*</span></label><input type="password" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })} placeholder="Required to save changes" style={inp} onFocus={e => e.target.style.borderColor='var(--accent-purple)'} onBlur={e => e.target.style.borderColor='var(--border)'} /></div>
                  <div><label style={lbl}>New Password <span style={{ color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label><input type="password" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} placeholder="Leave blank to keep current" style={inp} onFocus={e => e.target.style.borderColor='var(--accent-purple)'} onBlur={e => e.target.style.borderColor='var(--border)'} /></div>
                  {form.newPassword && (
                    <div>
                      <label style={lbl}>Confirm New Password</label>
                      <input type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat new password" style={{ ...inp, borderColor: form.confirmPassword && form.confirmPassword !== form.newPassword ? 'var(--accent-red)' : 'var(--border)' }} onFocus={e => e.target.style.borderColor = form.confirmPassword !== form.newPassword ? 'var(--accent-red)' : 'var(--accent-purple)'} onBlur={e => e.target.style.borderColor = form.confirmPassword !== form.newPassword ? 'var(--accent-red)' : 'var(--border)'} />
                      {form.confirmPassword && form.confirmPassword !== form.newPassword && <p style={{ fontSize: '12px', color: 'var(--accent-red)', marginTop: '4px' }}>Passwords do not match</p>}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                    <button type="submit" disabled={saving} style={{ flex: 1, padding: '12px', background: 'var(--accent-purple)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : 'Save Changes'}</button>
                    <button type="button" onClick={() => { setEditing(false); setMsg(null) }} style={{ flex: 1, padding: '12px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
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