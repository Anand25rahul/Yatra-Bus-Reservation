import { Link } from 'react-router-dom'

export default function PageNotFound() {
  return (
    <div className="page-bg" style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'1.5rem', textAlign:'center', padding:'2rem' }}>
      <div style={{ fontSize:'6rem', lineHeight:1 }}>🚫</div>
      <h1 style={{ fontSize:'clamp(3rem,8vw,5rem)', background:'linear-gradient(135deg,#6c63ff,#ff6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
        404
      </h1>
      <h2 style={{ fontSize:'1.4rem', fontWeight:600 }}>Page Not Found</h2>
      <p style={{ color:'var(--text-muted)', maxWidth:'340px', lineHeight:1.7 }}>
        Oops! The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/">
        <button className="btn btn-primary" style={{ width:'auto', padding:'0.78rem 2rem' }}>
          ← Back to Home
        </button>
      </Link>
    </div>
  )
}
