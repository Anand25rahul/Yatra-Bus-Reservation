import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'

export default function ForgotPassword() {
  const nav = useNavigate()
  const [email, setEmail]         = useState('')
  const [otp, setOtp]             = useState('')
  const [password, setPassword]   = useState('')
  const [confirmPw, setConfirmPw] = useState('')

  const [loading, setLoading]     = useState(false)
  const [step, setStep]           = useState(1) // 1: Send OTP, 2: Verify & Reset
  const [toast, setToast]         = useState(null)

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000) }

  async function requestOtp(e) {
    e.preventDefault()
    if (!email) return notify('Please enter your email address.', 'error')
    setLoading(true)
    try {
      await axios.post(`/api/auth/forgot-password?email=${encodeURIComponent(email)}`)
      notify('OTP sent successfully! Please check your inbox.', 'success')
      setStep(2)
    } catch (err) {
      notify(err.response?.data?.message || 'Email not found. Check and try again.')
    } finally { setLoading(false) }
  }

  async function verifyAndReset(e) {
    e.preventDefault()
    if (!otp) return notify('Please enter the 6-digit OTP code.', 'error')
    if (password.length < 6) return notify('Password must be at least 6 characters.', 'error')
    if (password !== confirmPw) return notify('Passwords do not match.', 'error')

    setLoading(true)
    try {
      await axios.post('/api/auth/reset-password', { email, otp, password })
      notify('Password reset successful! Redirecting to login...', 'success')
      setTimeout(() => nav('/login'), 2200)
    } catch (err) {
      notify(err.response?.data?.message || 'Verification failed. Try requesting a new OTP.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-bg" style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width:'100%', maxWidth:'420px' }}>

        {/* Brand */}
        <div style={{ textAlign:'center', marginBottom:'1.8rem' }}>
          <Link to="/">
            <h1 style={{ fontSize:'1.9rem', background:'linear-gradient(135deg,#6c63ff,#ff6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontStyle:'italic' }}>
              🚌 yatra.in
            </h1>
          </Link>
          <p style={{ color:'var(--text-muted)', marginTop:'0.25rem', fontSize:'0.875rem' }}>Security Portal</p>
        </div>

        <div className="glass-card">
          {step === 1 ? (
            /* ── Step 1: Request OTP ── */
            <>
              <h2 style={{ textAlign:'center', fontSize:'1.4rem', marginBottom:'0.3rem' }}>Reset Password</h2>
              <p style={{ color:'var(--text-muted)', textAlign:'center', fontSize:'0.875rem', marginBottom:'1.8rem' }}>
                We will email you a 6-digit OTP code to verify your account
              </p>

              <form onSubmit={requestOtp} id="forgot-password-form" noValidate>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    id="fp-email"
                    type="email"
                    className="form-input"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <button id="fp-submit-btn" type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner spinner-sm"/> : '📧 Send OTP Code'}
                </button>
              </form>

              <p style={{ textAlign:'center', marginTop:'1.4rem', color:'var(--text-muted)', fontSize:'0.875rem' }}>
                Remembered it?{' '}
                <Link to="/login" style={{ color:'var(--primary)', fontWeight:600 }}>Back to login</Link>
              </p>
            </>
          ) : (
            /* ── Step 2: Input OTP & New Password ── */
            <>
              <h2 style={{ textAlign:'center', fontSize:'1.4rem', marginBottom:'0.3rem' }}>Verify OTP</h2>
              <p style={{ color:'var(--text-muted)', textAlign:'center', fontSize:'0.875rem', marginBottom:'1.8rem' }}>
                Enter the OTP sent to <b>{email}</b>
              </p>

              <form onSubmit={verifyAndReset} id="reset-password-form" noValidate>
                <div className="form-group">
                  <label className="form-label">🔑 6-Digit OTP</label>
                  <input
                    id="rp-otp"
                    type="text"
                    className="form-input"
                    placeholder="Enter OTP code"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    required
                    maxLength="6"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">🔒 New Password</label>
                  <input
                    id="rp-password"
                    type="password"
                    className="form-input"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">🔒 Confirm Password</label>
                  <input
                    id="rp-confirm"
                    type="password"
                    className="form-input"
                    placeholder="Repeat new password"
                    value={confirmPw}
                    onChange={e => setConfirmPw(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.6rem' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>Back</button>
                  <button id="rp-submit-btn" type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <span className="spinner spinner-sm"/> : 'Reset Password'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
