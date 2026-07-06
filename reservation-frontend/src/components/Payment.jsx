import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { generateTicketPDF } from '../utils/ticketPDF'

export default function Payment() {
  const { busId, seats, coach } = useParams()
  const numSeats = parseInt(seats || '1')
  const nav = useNavigate()
  const [searchParams] = useSearchParams()

  const [bus, setBus]             = useState(null)
  const [loading, setLoading]     = useState(true)
  const [method, setMethod]       = useState('upi') // 'upi', 'card', 'netbanking'
  const [paying, setPaying]       = useState(false)
  const [success, setSuccess]     = useState(false)
  const [toast, setToast]         = useState(null)

  // Card inputs
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })
  // UPI inputs
  const [upiId, setUpiId] = useState('')

  const notify = (msg, type='info') => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000) }

  useEffect(() => {
    axios.get(`/api/buses/${busId}`)
      .then(r => setBus(r.data.data))
      .catch(() => notify('Failed to load bus details.', 'error'))
      .finally(() => setLoading(false))
  }, [busId])

  let pricePerSeat = bus?.costPerSeat || 0
  if (coach === 'AC Sleeper')      pricePerSeat = bus?.acSleeperPrice || pricePerSeat
  else if (coach === 'Non-AC Sleeper') pricePerSeat = bus?.nonAcSleeperPrice || pricePerSeat
  else if (coach === 'AC Seater')       pricePerSeat = bus?.acSeaterPrice || pricePerSeat
  else if (coach === 'Non-AC Seater')  pricePerSeat = bus?.nonAcSeaterPrice || pricePerSeat

  const baseFare = pricePerSeat * numSeats
  const gstRate = bus?.gstPercentage !== undefined ? bus.gstPercentage : 5
  const gst = Math.round(baseFare * (gstRate / 100))
  const total = baseFare + gst
  const targetPayeeUpiId = bus?.admin_id?.upiId || '7277772254@pthdfc'

  async function handlePay(e) {
    e.preventDefault()
    
    // Validation
    if (method === 'upi' && !upiId.includes('@')) {
      return notify('Please enter a valid UPI ID (e.g. name@okaxis).', 'error')
    }
    if (method === 'card' && (card.number.length < 16 || card.cvv.length < 3)) {
      return notify('Please fill in complete credit/debit card details.', 'error')
    }

    setPaying(true)

    // Simulate Payment Gateway Delay
    setTimeout(async () => {
      const user = JSON.parse(localStorage.getItem('User') || localStorage.getItem('Admin') || '{}')
      if (!user?.id) {
        setPaying(false)
        return notify('Session expired. Please login to book.', 'error')
      }

      const targetUserId = searchParams.get('userId') || user.id

      try {
        const res = await axios.post(`/api/tickets/${busId}/${targetUserId}/${numSeats}?coach=${encodeURIComponent(coach || '')}`)
        // Set success state to render confirmation screen
        setSuccess(true)
        setPaying(false)
        notify('Payment Successful! Generating ticket...', 'success')
        
        // Auto download PDF
        generateTicketPDF(res.data.data)

        // Redirect after a few seconds
        setTimeout(() => {
          nav('/my-tickets')
        }, 3000)
      } catch (err) {
        setPaying(false)
        notify(err.response?.data?.message || 'Booking failed during registration.', 'error')
      }
    }, 2500)
  }

  if (loading) {
    return (
      <div className="page-bg" style={centerFlex}>
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem', display:'flex', justifyContent:'center' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width:'100%', maxWidth:'800px' }}>
        
        {/* Cancel / Go Back */}
        <button onClick={() => nav(-1)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', marginBottom:'1.2rem', fontSize:'0.875rem', display:'flex', alignItems:'center', gap:'0.4rem', fontFamily:'Inter', fontWeight:500 }}>
          ← Cancel & Go Back
        </button>
        
        <h1 style={{ fontSize:'1.8rem', marginBottom:'1.5rem' }}>💳 Secured Checkout</h1>

        {!success ? (
          <div style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr', gap:'2rem' }}>
            
            {/* Left side — Payment Method Form */}
            <div>
              <div className="glass-card" style={{ padding:'1.5rem' }}>
                <h3 style={{ marginBottom:'1.2rem' }}>Choose Payment Method</h3>
                
                {/* Method Tabs */}
                <div style={{ display:'flex', gap:'0.6rem', marginBottom:'1.5rem' }}>
                  <TabBtn active={method === 'upi'} label="📱 UPI" onClick={() => setMethod('upi')} />
                  <TabBtn active={method === 'card'} label="💳 Card" onClick={() => setMethod('card')} />
                  <TabBtn active={method === 'net'} label="🏛️ Net Banking" onClick={() => setMethod('net')} />
                </div>

                <form onSubmit={handlePay}>
                  {method === 'upi' && (
                    <div style={{ animation:'fadeIn 0.25s' }}>
                      <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:'1rem' }}>
                        Scan the QR code with any UPI App or enter your UPI ID.
                      </p>
                      {/* Dynamic QR code placeholder */}
                      <div style={{ width:'140px', height:'140px', background:'#fff', padding:'8px', borderRadius:'10px', margin:'0 auto 1.5rem', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=upi://pay?pa=${encodeURIComponent(targetPayeeUpiId)}%26pn=${encodeURIComponent(bus?.admin_id?.travels_name || 'Yatra')}%26am=${total}%26cu=INR`} alt="Payment QR" style={{ width:'100%' }} />
                      </div>
                      
                      <div className="form-group">
                        <label className="form-label">UPI ID</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. name@upi"
                          value={upiId}
                          onChange={e => setUpiId(e.target.value)}
                          required={method === 'upi'}
                        />
                      </div>
                    </div>
                  )}

                  {method === 'card' && (
                    <div style={{ animation:'fadeIn 0.25s' }}>
                      <div className="form-group">
                        <label className="form-label">Cardholder Name</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Name on card"
                          value={card.name}
                          onChange={e => setCard(p => ({ ...p, name: e.target.value }))}
                          required={method === 'card'}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Card Number</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="1234 5678 9101 1121"
                          maxLength="16"
                          value={card.number}
                          onChange={e => setCard(p => ({ ...p, number: e.target.value }))}
                          required={method === 'card'}
                        />
                      </div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                        <div className="form-group">
                          <label className="form-label">Expiry Date</label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="MM/YY"
                            maxLength="5"
                            value={card.expiry}
                            onChange={e => setCard(p => ({ ...p, expiry: e.target.value }))}
                            required={method === 'card'}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">CVV</label>
                          <input
                            type="password"
                            className="form-input"
                            placeholder="123"
                            maxLength="3"
                            value={card.cvv}
                            onChange={e => setCard(p => ({ ...p, cvv: e.target.value }))}
                            required={method === 'card'}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {method === 'net' && (
                    <div style={{ animation:'fadeIn 0.25s' }}>
                      <div className="form-group">
                        <label className="form-label">Select Bank</label>
                        <select className="form-input" required={method === 'net'}>
                          <option value="">-- Choose Bank --</option>
                          <option>SBI Bank</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Kotak Bank</option>
                        </select>
                      </div>
                      <p style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>
                        You will be redirected to secure bank portal to authorize payment.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-success"
                    style={{ width:'100%', padding:'0.9rem', marginTop:'1.5rem' }}
                    disabled={paying}
                  >
                    {paying ? <span className="spinner spinner-sm" /> : `🔒 Pay ₹${total}`}
                  </button>
                </form>
              </div>
            </div>

            {/* Right side — Booking summary */}
            <div>
              <div className="glass-card" style={{ borderColor:'rgba(108,99,255,0.3)', padding:'1.5rem' }}>
                <h3 style={{ marginBottom:'1.2rem' }}>Ticket Summary</h3>

                {bus && (
                  <>
                    <div style={{ borderBottom:'1px solid var(--glass-border)', paddingBottom:'1rem', marginBottom:'1rem' }}>
                      <div style={{ fontWeight:700, fontSize:'1.1rem', marginBottom:'0.2rem' }}>{bus.name}</div>
                      <span style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>#{bus.busNumber}</span>
                    </div>

                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', marginBottom:'0.6rem' }}>
                      <span style={{ color:'var(--text-muted)' }}>Route:</span>
                      <span><b>{bus.from}</b> to <b>{bus.to}</b></span>
                    </div>

                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', marginBottom:'0.6rem' }}>
                      <span style={{ color:'var(--text-muted)' }}>Travel Date:</span>
                      <span>📅 <b>{bus.dateOfDeparture}</b></span>
                    </div>

                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', marginBottom:'0.6rem' }}>
                      <span style={{ color:'var(--text-muted)' }}>Coach:</span>
                      <span>🚐 <b>{coach}</b></span>
                    </div>

                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', marginBottom:'1.5rem' }}>
                      <span style={{ color:'var(--text-muted)' }}>Selected Seats:</span>
                      <span>💺 <b>{numSeats} seat{numSeats > 1 ? 's' : ''}</b></span>
                    </div>

                    {/* Fare breakdown */}
                    <div style={{ borderTop:'1px solid var(--glass-border)', paddingTop:'1rem' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'0.5rem', color:'var(--text-muted)' }}>
                        <span>Base Fare ({numSeats} × ₹{pricePerSeat})</span>
                        <span>₹{baseFare}</span>
                      </div>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'0.8rem', color:'var(--text-muted)' }}>
                        <span>Convenience Fee ({gstRate}% GST)</span>
                        <span>₹{gst}</span>
                      </div>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'1.2rem', fontWeight:800, color:'var(--success)', borderTop:'1px dotted var(--glass-border)', paddingTop:'0.75rem' }}>
                        <span>Amount Payable</span>
                        <span>₹{total}</span>
                      </div>
                    </div>
                  </>
                )}

              </div>
            </div>

          </div>
        ) : (
          /* ── SUCCESS STATE ── */
          <div className="glass-card" style={{ textAlign:'center', padding:'3.5rem', maxWidth:'500px', margin:'2rem auto' }}>
            <div style={{ width:'72px', height:'72px', background:'rgba(34,197,94,0.18)', border:'2px solid #22c55e', color:'#22c55e', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.5rem', margin:'0 auto 1.5rem', animation:'scaleUp 0.35s ease-out' }}>✓</div>
            <h2 style={{ fontSize:'1.6rem', marginBottom:'0.5rem' }}>Payment Successful!</h2>
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', lineHeight:1.6, marginBottom:'1.5rem' }}>
              Your ticket has been booked successfully.<br />
              We have generated your ticket PDF and downloaded it.
            </p>
            <div style={{ background:'rgba(255,255,255,0.03)', padding:'0.9rem 1.2rem', borderRadius:'10px', fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:'1.8rem' }}>
              Redirecting you to <b>My Tickets</b> page…
            </div>
            <button className="btn btn-primary" onClick={() => nav('/my-tickets')}>Go to My Tickets Now</button>
          </div>
        )}

      </div>
    </div>
  )
}

function TabBtn({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex:1, padding:'0.55rem', borderRadius:'8px', border:'1px solid',
        borderColor: active ? 'var(--primary)' : 'var(--glass-border)',
        background: active ? 'rgba(108,99,255,0.15)' : 'transparent',
        color: active ? 'var(--primary)' : 'var(--text-muted)',
        fontWeight:600, fontSize:'0.78rem', cursor:'pointer', transition:'all 0.2s', fontFamily:'Inter'
      }}
    >
      {label}
    </button>
  )
}

const centerFlex = { minHeight:'calc(100vh - 62px)', display:'flex', alignItems:'center', justifyContent:'center' }
