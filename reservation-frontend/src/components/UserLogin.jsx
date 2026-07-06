import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Brand } from './AdminLogin'
import { Toast } from './Login'

export default function UserLogin() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPw, setShowPw]     = useState(false)
  const [toast, setToast]       = useState(null)
  const nav = useNavigate()

  const notify = (msg, type = 'error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500) }

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await axios.post(`/api/users/verify-by-email?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`)
      localStorage.setItem('User', JSON.stringify(res.data.data))
      notify('Login successful!', 'success')
      setTimeout(() => nav('/adminhomepage'), 900)
    } catch (err) {
      notify(err.response?.data?.message || 'Invalid credentials.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-bg" style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width:'100%', maxWidth:'420px' }}>

        {/* Pink variant brand */}
        <div style={{ textAlign:'center', marginBottom:'1.8rem' }}>
          <Link to="/">
            <h1 style={{ fontSize:'1.9rem', background:'linear-gradient(135deg,#ff6584,#6c63ff)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontStyle:'italic' }}>
              🚌 yatra.in
            </h1>
          </Link>
          <p style={{ color:'var(--text-muted)', marginTop:'0.25rem', fontSize:'0.875rem' }}>Passenger Login</p>
        </div>

        <div className="glass-card" style={{ borderColor:'rgba(255,101,132,0.3)' }}>
          <h2 style={{ textAlign:'center', fontSize:'1.5rem', marginBottom:'0.3rem' }}>Welcome Traveller</h2>
          <p style={{ color:'var(--text-muted)', textAlign:'center', fontSize:'0.875rem', marginBottom:'1.8rem' }}>
            Sign in to search &amp; book bus tickets
          </p>

          <form onSubmit={submit} id="user-login-form" noValidate>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input id="ul-email" type="email" className="form-input" placeholder="user@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input id="ul-password" type={showPw ? 'text' : 'password'} className="form-input"
                  placeholder="Enter your password" value={password}
                  onChange={e => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  style={{ position:'absolute', right:'0.8rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:'1rem' }}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button id="user-login-btn" type="submit" className="btn btn-accent" disabled={loading} style={{ marginTop:'0.4rem' }}>
              {loading ? <span className="spinner spinner-sm" /> : 'Sign In →'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:'0.8rem' }}>
            <Link to="/forgot-password" style={{ color:'var(--text-muted)', fontSize:'0.82rem' }}>Forgot password?</Link>
          </p>
          <p style={{ textAlign:'center', marginTop:'1rem', color:'var(--text-muted)', fontSize:'0.875rem' }}>
            Not registered?{' '}
            <Link to="/usersignup" style={{ color:'var(--accent)', fontWeight:600 }}>Create account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
