import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

export default function AdminNavbar() {
  const nav   = useNavigate()
  const { t, i18n } = useTranslation()
  const admin = JSON.parse(localStorage.getItem('Admin') || '{}')
  const user  = JSON.parse(localStorage.getItem('User') || '{}')
  const isUser = !!user.id
  
  const currentSession = isUser ? user : admin
  const name = currentSession.name || 'User'

  const sub  = isUser ? t('passenger') : (admin.travels_name || t('admin'))

  const [theme, setTheme] = useState(() => localStorage.getItem('yatra_theme') || 'dark')

  // Sync theme to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('yatra_theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const handleLangChange = (e) => {
    const selectedLang = e.target.value
    i18n.changeLanguage(selectedLang)
    localStorage.setItem('yatra_lang', selectedLang)
  }

  function logout() {
    localStorage.removeItem('Admin')
    localStorage.removeItem('User')
    nav('/login')
  }

  // Dynamic Navigation Links translation via hook
  const NAV_LINKS = [
    { label: t('dashboard'),   path: '/adminhomepage' },
    { label: t('myBuses'),    path: '/adminhomepage/viewbus' },
    { label: t('users'),       path: '/adminhomepage/users' },
    { label: t('settings'),   path: '/adminhomepage/settings' },
    { label: t('myTickets'),  path: '/my-tickets' },
  ]

  const links = []
  NAV_LINKS.forEach(l => {
    if (l.path === '/my-tickets') {
      if (isUser) links.push(l)
    } else if (l.path === '/adminhomepage/viewbus' || l.path === '/adminhomepage/settings') {
      if (!isUser) links.push(l)
    } else if (l.path === '/adminhomepage/users') {
      if (!isUser) links.push(l)
    } else {
      links.push(l)
    }
  })

  return (
    <nav id="admin-navbar" style={{
      position: 'sticky', top: 0, zIndex: 100,
      height: '62px',
      background: 'var(--nav-bg)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--nav-border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 2rem', gap: '1rem',
    }}>
      {/* Logo */}
      <Link to="/adminhomepage">
        <span style={{
          fontSize: '1.45rem', fontStyle: 'italic', fontWeight: 800,
          background: 'linear-gradient(135deg,#6c63ff,#ff6584)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          🚌 yatra.in
        </span>
      </Link>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
        {links.map(l => (
          <Link
            key={l.path}
            to={l.path}
            style={{
              padding: '0.45rem 0.85rem', borderRadius: '8px',
              color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500,
              transition: 'all 0.18s', whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => { e.target.style.background='rgba(108,99,255,0.18)'; e.target.style.color='#fff' }}
            onMouseLeave={e => { e.target.style.background='transparent'; e.target.style.color='var(--text-muted)' }}
          >
            {l.label}
          </Link>
        ))}
      </div>

      {/* Right side — avatar + language + theme + logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flexShrink: 0 }}>
        
        {/* Language selector in navbar */}
        <select 
          value={i18n.language || 'english'} 
          onChange={handleLangChange} 
          style={langSelectStyle}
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

        {/* Theme toggler */}
        <button 
          onClick={toggleTheme} 
          style={themeTogglerStyle}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>{name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{sub}</div>
          </div>
          <div title={name} style={{
            width: '36px', height: '36px', borderRadius: '50%',
            background: isUser ? 'linear-gradient(135deg,#ff6584,#6c63ff)' : 'linear-gradient(135deg,#6c63ff,#ff6584)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.875rem', fontWeight: 800, color: '#fff', flexShrink: 0,
          }}>
            {name ? name[0].toUpperCase() : 'U'}
          </div>
          <button
            id="logout-btn"
            onClick={logout}
            style={{
              padding: '0.45rem 0.9rem', borderRadius: '8px',
              background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)',
              color: '#ef4444', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.18s', fontFamily: 'Inter', whiteSpace: 'nowrap'
            }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.25)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.12)'}
          >
            {t('logout')}
          </button>
        </div>
      </div>
    </nav>
  )
}

const langSelectStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--glass-border)',
  color: 'var(--text)',
  padding: '0.35rem 0.7rem',
  fontSize: '0.82rem',
  borderRadius: '6px',
  cursor: 'pointer',
  outline: 'none',
  fontFamily: 'Inter, sans-serif'
}

const themeTogglerStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--glass-border)',
  color: 'var(--text)',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1rem',
  boxShadow: 'var(--shadow)',
  transition: 'transform 0.2s ease, background 0.2s ease',
  outline: 'none',
  padding: 0
}
