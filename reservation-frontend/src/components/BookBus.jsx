import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { generateTicketPDF } from '../utils/ticketPDF'
import { useTranslation } from 'react-i18next'

export default function BookBus() {
  const { id }  = useParams()
  const nav     = useNavigate()
  const { t }   = useTranslation()
  const [bus, setBus]         = useState(null)
  const [seats, setSeats]     = useState(1)
  const [coach, setCoach]     = useState('AC Sleeper')
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [toast, setToast]     = useState(null)

  const admin = JSON.parse(localStorage.getItem('Admin') || '{}')
  const user  = JSON.parse(localStorage.getItem('User') || '{}')
  const isAdmin = !!admin.id

  const notify = (msg, type='info') => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000) }

  useEffect(() => {
    axios.get(`/api/buses/${id}`)
      .then(r => setBus(r.data.data))
      .catch(() => notify('Failed to load bus details.', 'error'))
      .finally(() => setLoading(false))
  }, [id])

  async function book() {
    if (isAdmin) return notify(t('bookingRestricted'), 'error')

    const activeUser = JSON.parse(localStorage.getItem('User') || '{}')
    if (!activeUser?.id) return notify('Please login to book a ticket.', 'error')

    const avail = bus?.availableSeats ?? bus?.numberOfSeats ?? 0
    if (seats > avail) return notify('Not enough seats available.', 'error')
    
    // Redirect to secure checkout page
    nav(`/adminhomepage/payment/${id}/${seats}/${encodeURIComponent(coach)}?userId=${activeUser.id}`)
  }

  const avail      = bus?.availableSeats ?? bus?.numberOfSeats ?? 0
  const seatOpts   = Array.from({ length: Math.min(avail, 10) }, (_, i) => i + 1)
  let pricePerSeat = bus?.costPerSeat || 0
  if (coach === 'AC Sleeper')      pricePerSeat = bus?.acSleeperPrice || pricePerSeat
  else if (coach === 'Non-AC Sleeper') pricePerSeat = bus?.nonAcSleeperPrice || pricePerSeat
  else if (coach === 'AC Seater')       pricePerSeat = bus?.acSeaterPrice || pricePerSeat
  else if (coach === 'Non-AC Seater')  pricePerSeat = bus?.nonAcSeaterPrice || pricePerSeat

  const totalCost = pricePerSeat * seats

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem', display:'flex', justifyContent:'center' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width:'100%', maxWidth:'540px' }}>

        {/* Back */}
        <button onClick={() => nav(-1)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', marginBottom:'1rem', fontSize:'0.875rem' }}>
          {t('back')}
        </button>
        <h1 style={{ fontSize:'1.8rem', marginBottom:'1.5rem' }}>{t('bookTicket')}</h1>

        {loading ? (
          <div className="glass-card" style={{ textAlign:'center', padding:'3rem' }}>
            <div className="spinner" />
            <p style={{ color:'var(--text-muted)', marginTop:'1rem' }}>{t('loadingBus')}</p>
          </div>
        ) : !bus ? (
          <div className="glass-card" style={{ textAlign:'center', padding:'3rem' }}>
            <p style={{ color:'var(--text-muted)' }}>{t('busNotFound')}</p>
          </div>
        ) : (
          <>
            {/* Bus Info */}
            <div className="glass-card" style={{ marginBottom:'1.4rem', borderColor:'rgba(108,99,255,0.3)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.4rem' }}>
                <div style={{ width:'58px', height:'58px', borderRadius:'14px', background:'rgba(108,99,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2rem' }}>🚌</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'1.2rem' }}>{bus.name}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:'0.85rem', marginTop:'0.2rem' }}>#{bus.busNumber}</div>
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr auto 1fr', alignItems:'center', gap:'1rem' }}>
                <RouteBox label={t('departure')} city={bus.from} />
                <span style={{ fontSize:'1.6rem', color:'var(--primary)' }}>➔</span>
                <RouteBox label={t('destination')} city={bus.to} />
              </div>
            </div>

            {/* Selection Form */}
            <div className="glass-card">
              {isAdmin && (
                <div style={{ padding:'0.9rem', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:'10px', color:'#ef4444', fontSize:'0.85rem', marginBottom:'1.2rem', textAlign:'center', fontFamily:'Inter', fontWeight:600 }}>
                  {t('bookingRestricted')}
                </div>
              )}

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.2rem', marginBottom:'1.4rem' }}>
                <div className="form-group">
                  <label className="form-label">{t('selectSeats')}</label>
                  <select className="form-input" value={seats} onChange={e => setSeats(parseInt(e.target.value))}>
                    {seatOpts.map(n => <option key={n} value={n}>{n} Seat{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('coachType')}</label>
                  <select className="form-input" value={coach} onChange={e => setCoach(e.target.value)}>
                    <option>AC Sleeper</option>
                    <option>Non-AC Sleeper</option>
                    <option>AC Seater</option>
                    <option>Non-AC Seater</option>
                  </select>
                </div>
              </div>

              {/* Cost summary */}
              {totalCost > 0 && (
                <div style={{ padding:'1rem', background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.2)', borderRadius:'10px', marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>{t('totalAmount')}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>₹{pricePerSeat} × {seats} seat{seats>1?'s':''}</div>
                  </div>
                  <div style={{ fontWeight:800, fontSize:'1.8rem', color:'var(--success)' }}>₹{totalCost}</div>
                </div>
              )}
              
              <button
                id="confirm-booking-btn"
                className="btn btn-success"
                style={{ width:'100%', padding:'0.9rem' }}
                onClick={book}
                disabled={booking || avail === 0}
              >
                {booking ? <span className="spinner spinner-sm"/> : avail === 0 ? t('soldOut') : t('confirmBooking')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function RouteBox({ label, city }) {
  return (
    <div style={{ textAlign:'center', background:'rgba(255,255,255,0.05)', padding:'0.9rem 1rem', borderRadius:'12px' }}>
      <div style={{ color:'var(--text-muted)', fontSize:'0.72rem', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'4px' }}>{label}</div>
      <div style={{ fontWeight:700, fontSize:'1.1rem' }}>{city}</div>
    </div>
  )
}
