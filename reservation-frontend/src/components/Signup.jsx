import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { useTranslation } from 'react-i18next'

const languages = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'हिंदी' },
  { value: 'tamil', label: 'தமிழ்' },
  { value: 'telugu', label: 'తెలుగు' },
  { value: 'kannada', label: 'ಕನ್ನಡ' },
  { value: 'urdu', label: 'اردو' },
  { value: 'bangla', label: 'বাংলা' },
  { value: 'malyalam', label: 'മലയാളം' }
];

export default function Signup() {
  const { t, i18n } = useTranslation()
  const nav                       = useNavigate()
  const [loading, setLoading]     = useState(false)
  const [toast, setToast]         = useState(null)
  const [theme, setTheme]         = useState(() => localStorage.getItem('yatra_theme') || 'dark')

  // Check the path to see if a specific registration type is requested
  const isPassengerOnly = window.location.pathname === '/usersignup'
  const isAgencyOnly    = window.location.pathname === '/adminsignup'

  // Determine initial role: defaults to admin if route is /adminsignup, else user
  const [role, setRole] = useState(() => {
    if (isAgencyOnly) return 'admin'
    return 'user'
  })

  // Form states
  const [form, setForm] = useState({
    name: '', username: '', email: '', password: '', phone: '',
    gender: 'Male', age: '',
    gst_number: '', travels_name: ''
  })

  // Sync theme to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('yatra_theme', theme)
  }, [theme])

  const handleLangChange = (e) => {
    const selectedLang = e.target.value
    i18n.changeLanguage(selectedLang)
    localStorage.setItem('yatra_lang', selectedLang)
  }

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000) }
  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setLoading(true)

    try {
      if (role === 'user') {
        const payload = {
          name: form.name,
          username: form.username,
          email: form.email,
          password: form.password,
          phone: form.phone,
          gender: form.gender,
          age: form.age
        }
        await axios.post('/api/auth/signup', payload)
        notify(t('toastSignupUserSuccess'), 'success')
      } else {
        const payload = {
          name: form.name,
          username: form.username,
          email: form.email,
          password: form.password,
          phone: form.phone,
          gst_number: form.gst_number,
          travels_name: form.travels_name
        }
        await axios.post('/api/auth/signup', payload)
        notify(t('toastSignupAdminSuccess'), 'success')
      }
      setTimeout(() => nav('/login'), 2200)
    } catch (err) {
      notify(err.response?.data?.message || t('toastSignupFailed'))
    } finally { setLoading(false) }
  }

  // Set page headers depending on active signup mode
  const titleText = role === 'user' ? t('userTitle') : t('adminTitle')
  const subtitleText = role === 'user' ? t('userSubtitle') : t('adminSubtitle')

  return (
    <div className="page-bg" style={pageStyle}>
      {toast && <Toast {...toast} />}

      {/* Header controls bar */}
      <div style={controlsBar}>
        {/* Language selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.1rem' }}>🌐</span>
          <select 
            value={i18n.language || 'english'} 
            onChange={handleLangChange} 
            style={langSelect}
            className="form-input"
          >
            {languages.map(l => (
              <option 
                key={l.value} 
                value={l.value}
                style={{ background: 'var(--bg-card)', color: 'var(--text)' }}
              >
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {/* Theme toggler */}
        <button 
          onClick={toggleTheme} 
          style={themeToggler}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
      
      <div style={{ width:'100%', maxWidth:'520px', marginTop: '2rem' }}>

        {/* Brand */}
        <div style={{ textAlign:'center', marginBottom:'1.8rem' }}>
          <Link to="/">
            <h1 style={{ fontSize:'1.9rem', background:'linear-gradient(135deg,#6c63ff,#ff6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontStyle:'italic' }}>
              🚌 yatra.in
            </h1>
          </Link>
          <p style={{ color:'var(--text-muted)', marginTop:'0.25rem', fontSize:'0.875rem' }}>
            {role === 'user' ? t('createAccount') : t('registerAgency')}
          </p>
        </div>

        <div className="glass-card" style={{ borderColor: role === 'user' ? 'rgba(255,101,132,0.3)' : 'rgba(108,99,255,0.3)' }}>
          <h2 style={{ textAlign:'center', fontSize:'1.4rem', marginBottom:'0.3rem' }}>{titleText}</h2>
          <p style={{ color:'var(--text-muted)', textAlign:'center', fontSize:'0.875rem', marginBottom:'1.5rem' }}>
            {subtitleText}
          </p>

          {/* Role selector tabs — only show if NOT accessed via dedicated /usersignup or /adminsignup paths */}
          {!isPassengerOnly && !isAgencyOnly && (
            <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.6rem' }}>
              <button
                type="button"
                onClick={() => setRole('user')}
                style={{
                  flex:1, padding:'0.65rem', borderRadius:'10px', border:'1px solid',
                  borderColor: role === 'user' ? 'var(--accent)' : 'var(--glass-border)',
                  background: role === 'user' ? 'rgba(255,101,132,0.15)' : 'transparent',
                  color: role === 'user' ? 'var(--accent)' : 'var(--text-muted)',
                  fontWeight:600, fontSize:'0.875rem', cursor:'pointer', transition:'all 0.2s', fontFamily:'Inter'
                }}
              >
                🧑 {t('passenger')}
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                style={{
                  flex:1, padding:'0.65rem', borderRadius:'10px', border:'1px solid',
                  borderColor: role === 'admin' ? 'var(--primary)' : 'var(--glass-border)',
                  background: role === 'admin' ? 'rgba(108,99,255,0.15)' : 'transparent',
                  color: role === 'admin' ? 'var(--primary)' : 'var(--text-muted)',
                  fontWeight:600, fontSize:'0.875rem', cursor:'pointer', transition:'all 0.2s', fontFamily:'Inter'
                }}
              >
                👔 {t('adminTitle')}
              </button>
            </div>
          )}

          <form onSubmit={submit} id="signup-form" noValidate>
            
            {/* Common fields: Name, Username */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem' }}>
              <div className="form-group">
                <label className="form-label">{t('fullName')}</label>
                <input type="text" name="name" className="form-input" placeholder="Your name" value={form.name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">{t('username')}</label>
                <input type="text" name="username" className="form-input" placeholder="Unique username" value={form.username} onChange={onChange} required />
              </div>
            </div>

            {/* Common fields: Email, Phone */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem' }}>
              <div className="form-group">
                <label className="form-label">{t('emailAddress')}</label>
                <input type="email" name="email" className="form-input" placeholder="name@example.com" value={form.email} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">{t('phoneNumber')}</label>
                <input type="tel" name="phone" className="form-input" placeholder="10-digit number" value={form.phone} onChange={onChange} required />
              </div>
            </div>

            {/* Common fields: Password */}
            <div className="form-group">
              <label className="form-label">{t('password')}</label>
              <input type="password" name="password" className="form-input" placeholder="Secret password" value={form.password} onChange={onChange} required />
            </div>

            {/* Role specific fields */}
            {role === 'user' ? (
              /* Passenger extra: Gender, Age */
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem' }}>
                <div className="form-group">
                  <label className="form-label">{t('gender')}</label>
                  <select name="gender" className="form-input" value={form.gender} onChange={onChange} required>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('age')}</label>
                  <input type="number" name="age" className="form-input" placeholder="Your age" value={form.age} onChange={onChange} required min="1" />
                </div>
              </div>
            ) : (
              /* Admin extra: GST, Travels name */
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem' }}>
                <div className="form-group">
                  <label className="form-label">{t('gstNumber')}</label>
                  <input type="text" name="gst_number" className="form-input" placeholder="Agency GSTIN" value={form.gst_number} onChange={onChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('agencyName')}</label>
                  <input type="text" name="travels_name" className="form-input" placeholder="e.g. Travels" value={form.travels_name} onChange={onChange} required />
                </div>
              </div>
            )}

            <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.6rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => nav('/login')}>{t('cancel')}</button>
              <button id="signup-btn" type="submit" className={`btn ${role === 'user' ? 'btn-accent' : 'btn-primary'}`} disabled={loading}>
                {loading ? <span className="spinner spinner-sm"/> : `${role === 'user' ? t('createAccount') : t('registerAgency')} →`}
              </button>
            </div>
          </form>

          <p style={{ textAlign:'center', marginTop:'1.4rem', color:'var(--text-muted)', fontSize:'0.875rem' }}>
            {t('alreadyRegistered')}{' '}
            <Link to="/login" style={{ color: role === 'user' ? 'var(--accent)' : 'var(--primary)', fontWeight:600 }}>{t('signInSmall')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

/* ── Styles ── */
const pageStyle = {
  minHeight: '100vh', display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center', padding: '2rem',
  position: 'relative'
}

const controlsBar = {
  position: 'absolute',
  top: '1.5rem',
  right: '2rem',
  display: 'flex',
  alignItems: 'center',
  gap: '1.2rem',
  zIndex: 1000
}

const langSelect = {
  padding: '0.4rem 2.2rem 0.4rem 0.8rem',
  fontSize: '0.875rem',
  cursor: 'pointer',
  borderRadius: '8px',
  width: 'auto',
  background: 'var(--bg-card)',
  color: 'var(--text)',
  borderColor: 'var(--glass-border)'
}

const themeToggler = {
  background: 'var(--bg-card)',
  border: '1px solid var(--glass-border)',
  color: 'var(--text)',
  width: '38px',
  height: '38px',
  borderRadius: '50%',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1.2rem',
  boxShadow: 'var(--shadow)',
  transition: 'transform 0.2s ease, background 0.2s ease'
}
