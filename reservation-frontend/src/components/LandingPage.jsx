import { Link } from 'react-router-dom'

const features = [
  { icon: '⚡', label: 'Instant Booking' },
  { icon: '🔒', label: 'Secure & Safe' },
  { icon: '📱', label: '24/7 Support' },
  { icon: '🎟️', label: 'E-Tickets' },
]

export default function LandingPage() {
  return (
    <div className="page-bg" style={{
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '2rem', gap: '3rem'
    }}>
      {/* ── Hero ── */}
      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
          background: 'linear-gradient(135deg, #6c63ff 30%, #ff6584)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1.2, marginBottom: '1rem'
        }}>
          🚌 yatra.in
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '420px', lineHeight: 1.7 }}>
          India's most trusted bus reservation platform.<br />Book your journey in seconds.
        </p>
      </div>

      {/* ── Unified Portal Card ── */}
      <div className="glass-card" style={{ width: '380px', padding: '2rem', textAlign: 'center', borderColor: 'rgba(108,99,255,0.25)' }}>
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(255,101,132,0.2))',
          border: '2px solid rgba(108,99,255,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem', fontSize: '2.4rem'
        }}>
          🔑
        </div>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>Unified Portal</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          One login for travelers, operators, and administrators.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <Link to="/login" style={{ textDecoration: 'none' }}>
            <button className="btn btn-primary" style={{ width: '100%', padding: '0.8rem 1.2rem', fontWeight: 700 }}>
              Sign In →
            </button>
          </Link>
          <Link to="/signup" style={{ textDecoration: 'none' }}>
            <button className="btn btn-ghost" style={{ width: '100%', padding: '0.8rem 1.2rem', fontWeight: 600 }}>
              Create Account
            </button>
          </Link>
        </div>
      </div>

      {/* ── Feature Pills ── */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {features.map(f => (
          <span key={f.label} style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.5rem 1.1rem',
            background: 'var(--glass)', border: '1px solid var(--glass-border)',
            borderRadius: '50px', fontSize: '0.85rem', color: 'var(--text-muted)'
          }}>
            {f.icon} {f.label}
          </span>
        ))}
      </div>
    </div>
  )
}

