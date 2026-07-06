import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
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

export default function Login() {
  const { t, i18n } = useTranslation()
  const [theme, setTheme] = useState(() => localStorage.getItem('yatra_theme') || 'dark')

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

  return (
    <div className="page-bg" style={pageStyle}>
      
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

      {/* Brand logo */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem', marginTop: '2rem' }}>
        <Link to="/">
          <h1 style={{ fontSize: '2.2rem', background: 'linear-gradient(135deg,#6c63ff,#ff6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontStyle: 'italic' }}>
            🚌 yatra.in
          </h1>
        </Link>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.4rem', fontSize: '0.95rem' }}>
          {t('portalSubtitle')}
        </p>
      </div>

      {/* Two login boxes side by side */}
      <div style={boxContainer}>
        {/* Admin Login Box */}
        <LoginBox
          type="admin"
          title={t('adminTitle')}
          subtitle={t('adminSubtitle')}
          icon="👔"
          gradient="linear-gradient(135deg,#6c63ff,#5a52d5)"
          accentColor="var(--primary)"
          borderColor="rgba(108,99,255,0.35)"
          bgHighlight="rgba(108,99,255,0.12)"
          btnClass="btn btn-primary"
          signupLink="/adminsignup"
          signupLabel={t('registerAgency')}
          t={t}
        />

        {/* Divider */}
        <div style={dividerStyle}>
          <div style={dividerLine} />
          <span style={dividerText}>OR</span>
          <div style={dividerLine} />
        </div>

        {/* User Login Box */}
        <LoginBox
          type="user"
          title={t('userTitle')}
          subtitle={t('userSubtitle')}
          icon="🧑"
          gradient="linear-gradient(135deg,#ff6584,#e0455e)"
          accentColor="var(--accent)"
          borderColor="rgba(255,101,132,0.35)"
          bgHighlight="rgba(255,101,132,0.12)"
          btnClass="btn btn-accent"
          signupLink="/usersignup"
          signupLabel={t('createAccount')}
          t={t}
        />
      </div>

      {/* Forgot password link — shared */}
      <p style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <Link to="/forgot-password" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          {t('forgotPassword')}
        </Link>
      </p>
    </div>
  )
}

/* ── Login Box Component ── */
function LoginBox({ type, title, subtitle, icon, gradient, accentColor, borderColor, bgHighlight, btnClass, signupLink, signupLabel, t }) {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPw, setShowPw]     = useState(false)
  const [showResend, setShowResend] = useState(false)
  const [toast, setToast]       = useState(null)
  const nav = useNavigate()

  const notify = (msg, type = 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setShowResend(false)
    try {
      const res = await axios.post('/api/auth/login', { email, password })
      const payload = res.data.data
      const role = payload.role

      // Validate role matches the box used
      if (type === 'admin' && role !== 'admin') {
        notify(t('wrongAdmin'), 'error')
        setLoading(false)
        return
      }
      if (type === 'user' && role !== 'user') {
        notify(t('wrongUser'), 'error')
        setLoading(false)
        return
      }

      if (role === 'admin') {
        localStorage.setItem('Admin', JSON.stringify(payload))
        localStorage.removeItem('User')
      } else {
        localStorage.setItem('User', JSON.stringify(payload))
        localStorage.removeItem('Admin')
      }

      notify(`${t('toastSaveSuccess') || 'Success!'} Welcome back, ${payload.name}!`, 'success')
      setTimeout(() => {
        if (role === 'admin') {
          nav('/adminhomepage/viewbus')
        } else {
          nav('/adminhomepage')
        }
      }, 900)
    } catch (err) {
      const errMsg = err.response?.data?.message || t('invalidCreds')
      notify(errMsg)
      if (err.response?.status === 403) {
        setShowResend(true)
      }
    } finally {
      setLoading(false)
    }
  }

  async function resendActivation() {
    if (!email) {
      notify('Please enter your email or username first.', 'error')
      return
    }
    setLoading(true)
    try {
      await axios.post('/api/auth/resend-activation', { email })
      notify(t('toastResendSuccess'), 'success')
      setShowResend(false)
    } catch (err) {
      notify(err.response?.data?.message || t('toastResendFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ flex: 1, minWidth: '300px', maxWidth: '400px' }}>
      {toast && <Toast {...toast} />}

      <div className="glass-card" style={{ borderColor, position: 'relative', overflow: 'hidden' }}>
        {/* Accent top bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: gradient }} />

        {/* Icon + Title */}
        <div style={{ textAlign: 'center', marginBottom: '1.6rem', paddingTop: '0.5rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: bgHighlight, border: `2px solid ${borderColor}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 0.9rem', fontSize: '1.6rem'
          }}>
            {icon}
          </div>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '0.2rem' }}>{title}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{subtitle}</p>
        </div>

        <form onSubmit={submit} id={`${type}-login-form`} noValidate>
          <div className="form-group">
            <label className="form-label">{t('emailOrUsername')}</label>
            <input
              id={`${type}-email`} type="text" className="form-input"
              placeholder={type === 'admin' ? t('placeholderAdmin') : t('placeholderUser')}
              value={email} onChange={e => setEmail(e.target.value)} required
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t('password')}</label>
            <div style={{ position: 'relative' }}>
              <input
                id={`${type}-password`} type={showPw ? 'text' : 'password'} className="form-input"
                placeholder={t('enterPassword')} value={password}
                onChange={e => setPassword(e.target.value)} required
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                style={eyeBtn}>{showPw ? '🙈' : '👁️'}</button>
            </div>
          </div>

          <button id={`${type}-login-btn`} type="submit" className={btnClass} disabled={loading}
            style={{ marginTop: '0.4rem' }}>
            {loading ? <span className="spinner spinner-sm" /> : t('signIn')}
          </button>

          {showResend && (
            <button
              type="button"
              onClick={resendActivation}
              className="btn btn-ghost"
              style={{
                marginTop: '0.8rem',
                width: '100%',
                color: accentColor,
                borderColor: accentColor,
                fontSize: '0.8rem',
                padding: '0.45rem 0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem'
              }}
              disabled={loading}
            >
              ✉️ {t('resendActivationLink')}
            </button>
          )}
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.4rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          {t('newHere')}{' '}
          <Link to={signupLink} style={{ color: accentColor, fontWeight: 600 }}>{signupLabel}</Link>
        </p>
      </div>
    </div>
  )
}

/* ── Toast ── */
export function Toast({ msg, type }) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' }
  const bg = { success: 'rgba(22,163,74,.92)', error: 'rgba(220,38,38,.92)', info: 'rgba(99,88,240,.92)' }
  return (
    <div style={{
      position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999,
      padding: '0.9rem 1.4rem', borderRadius: '12px', fontWeight: 500, fontSize: '0.9rem',
      background: bg[type] || bg.error, color: '#fff', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', gap: '0.6rem', border: '1px solid rgba(255,255,255,0.08)',
      animation: 'slideIn 0.25s ease-out'
    }}>
      <span>{icons[type] || icons.error}</span>
      <span>{msg}</span>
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

const boxContainer = {
  display: 'flex', gap: '2rem', alignItems: 'stretch',
  flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: '920px'
}

const dividerStyle = {
  display: 'flex', flexDirection: 'column', alignItems: 'center',
  justifyContent: 'center', gap: '0.6rem', padding: '0 0.5rem'
}
const dividerLine = {
  width: '2px', height: '60px',
  background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.15), transparent)'
}
const dividerText = {
  color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600,
  letterSpacing: '0.08em', textTransform: 'uppercase'
}

const eyeBtn = {
  position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)',
  background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem'
}
