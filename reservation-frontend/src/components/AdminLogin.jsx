import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function AdminLogin() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPw, setShowPw]     = useState(false)
  const [toast, setToast]       = useState(null)
  const nav = useNavigate()

  const notify = (msg, type = 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await axios.post(`/api/admins/verify-by-email?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`)
      localStorage.setItem('Admin', JSON.stringify(res.data.data))
      notify('Login successful! Redirecting…', 'success')
      setTimeout(() => nav('/adminhomepage'), 900)
    } catch (err) {
      notify(err.response?.data?.message || 'Invalid credentials. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-bg" style={pageStyle}>
      {toast && <Toast {...toast} />}

      <div style={{ width: '100%', maxWidth: '420px' }}>
        <Brand subtitle="Admin Login" />

        <div className="glass-card">
          <h2 style={headingStyle}>Welcome back</h2>
          <p style={subStyle}>Sign in to manage your fleet</p>

          <form onSubmit={submit} id="admin-login-form" noValidate>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input id="al-email" type="email" className="form-input" placeholder="admin@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input id="al-password" type={showPw ? 'text' : 'password'} className="form-input"
                  placeholder="Enter your password" value={password}
                  onChange={e => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  style={eyeBtn}>{showPw ? '🙈' : '👁️'}</button>
              </div>
            </div>

            <button id="admin-login-btn" type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '0.4rem' }}>
              {loading ? <span className="spinner spinner-sm" /> : 'Sign In →'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:'0.8rem' }}>
            <Link to="/forgot-password" style={{ color:'var(--text-muted)', fontSize:'0.82rem' }}>Forgot password?</Link>
          </p>
          <p style={footerLink}>
            New admin?{' '}
            <Link to="/adminsignup" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

/* ── shared micro-components ── */
export function Brand({ subtitle }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
      <Link to="/">
        <h1 style={{ fontSize: '1.9rem', background: 'linear-gradient(135deg,#6c63ff,#ff6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontStyle: 'italic' }}>
          🚌 yatra.in
        </h1>
      </Link>
      {subtitle && <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.875rem' }}>{subtitle}</p>}
    </div>
  )
}

export function Toast({ msg, type }) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' }
  const bg = { success: 'rgba(22,163,74,.92)', error: 'rgba(220,38,38,.92)', info: 'rgba(99,88,240,.92)' }
  return (
    <div style={{
      position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999,
      padding: '0.9rem 1.4rem', borderRadius: '12px', fontWeight: 500, fontSize: '0.9rem',
      background: bg[type], color: '#fff',
      boxShadow: '0 8px 32px rgba(0,0,0,.3)',
      display: 'flex', alignItems: 'center', gap: '0.6rem',
      backdropFilter: 'blur(16px)', minWidth: '260px', animation: 'toastIn .3s ease',
    }}>
      {icons[type]} {msg}
    </div>
  )
}

const pageStyle   = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }
const headingStyle = { textAlign: 'center', fontSize: '1.5rem', marginBottom: '0.3rem' }
const subStyle    = { color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.875rem', marginBottom: '1.8rem' }
const footerLink  = { textAlign: 'center', marginTop: '1.4rem', color: 'var(--text-muted)', fontSize: '0.875rem' }
const eyeBtn      = { position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }
