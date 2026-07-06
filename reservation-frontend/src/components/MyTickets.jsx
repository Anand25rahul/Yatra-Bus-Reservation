import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { generateTicketPDF } from '../utils/ticketPDF'
import { useTranslation } from 'react-i18next'

export default function MyTickets() {
  const { t } = useTranslation()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast]     = useState(null)
  const nav = useNavigate()

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('User') || localStorage.getItem('Admin') || '{}')
    if (!user?.id) { nav('/login'); return }

    axios.get(`/api/tickets/user/${user.id}`)
      .then(res => setTickets(res.data.data || []))
      .catch(() => notify('Failed to load tickets.'))
      .finally(() => setLoading(false))
  }, [])

  const statusColor = {
    BOOKED:    { bg:'rgba(34,197,94,0.12)', border:'rgba(34,197,94,0.35)', color:'#22c55e' },
    CANCELLED: { bg:'rgba(239,68,68,0.12)', border:'rgba(239,68,68,0.35)', color:'#ef4444' },
    PENDING:   { bg:'rgba(245,158,11,0.12)', border:'rgba(245,158,11,0.35)', color:'#f59e0b' },
  }

  const user = JSON.parse(localStorage.getItem('User') || localStorage.getItem('Admin') || '{}')

  return (
    <div className="page-bg" style={{ minHeight:'100vh', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ maxWidth:'900px', margin:'0 auto' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'2rem', flexWrap:'wrap', gap:'1rem' }}>
          <div>
            <h1 style={{ fontSize:'1.8rem', marginBottom:'0.25rem' }}>{t('myTicketsHeader')}</h1>
            <p style={{ color:'var(--text-muted)' }}>{tickets.length} {t('bookingsFound')}</p>
          </div>
          <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => nav('/adminhomepage')}>
            {t('bookNew')}
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ textAlign:'center', padding:'4rem' }}>
            <div className="spinner" />
            <p style={{ color:'var(--text-muted)', marginTop:'1rem' }}>{t('loadingTickets')}</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="glass-card" style={{ textAlign:'center', padding:'3.5rem' }}>
            <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🎟️</div>
            <h3 style={{ marginBottom:'0.5rem' }}>{t('noBookings')}</h3>
            <p style={{ color:'var(--text-muted)', marginBottom:'1.5rem' }}>{t('startSearching')}</p>
            <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => nav('/adminhomepage')}>
              {t('searchBusesBtn')}
            </button>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {tickets.map(tData => {
              const bus = tData.bus || {}
              const style = statusColor[tData.status] || statusColor.PENDING
              return (
                <div key={tData.id || tData._id} className="glass-card" style={{ padding:'1.4rem 1.8rem', borderColor:'rgba(108,99,255,0.2)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'1rem' }}>

                    {/* Left — bus info */}
                    <div style={{ flex:1, minWidth:'220px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.8rem', marginBottom:'1rem' }}>
                        <div style={{ width:'44px', height:'44px', borderRadius:'10px', background:'rgba(108,99,255,0.18)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem' }}>🚌</div>
                        <div>
                          <div style={{ fontWeight:700, fontSize:'1.05rem' }}>{bus.name || 'Bus'}</div>
                          <div style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>#{bus.busNumber}</div>
                        </div>
                      </div>

                      {/* Route */}
                      <div style={{ display:'flex', alignItems:'center', gap:'0.9rem', marginBottom:'0.8rem' }}>
                        <div>
                          <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', textTransform:'uppercase' }}>{t('departure')}</div>
                          <div style={{ fontWeight:600 }}>{bus.from}</div>
                        </div>
                        <span style={{ color:'var(--primary)', fontSize:'1.2rem' }}>→</span>
                        <div>
                          <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', textTransform:'uppercase' }}>{t('destination')}</div>
                          <div style={{ fontWeight:600 }}>{bus.to}</div>
                        </div>
                      </div>

                      <div style={{ display:'flex', gap:'1.5rem', fontSize:'0.85rem', color:'var(--text-muted)' }}>
                        <span>📅 {t('departure')}: <b style={{ color:'var(--text)' }}>{bus.dateOfDeparture}</b></span>
                      </div>
                    </div>

                    {/* Right — ticket details */}
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'0.7rem', minWidth:'150px' }}>
                      {/* Status badge */}
                      <span style={{ padding:'0.35rem 0.9rem', borderRadius:'50px', fontSize:'0.78rem', fontWeight:700, background:style.bg, border:`1px solid ${style.border}`, color:style.color }}>
                        {tData.status}
                      </span>
                      {/* Seats */}
                      <div style={{ textAlign:'right' }}>
                        <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', textTransform:'uppercase' }}>{t('seatsBooked')}</div>
                        <div style={{ fontWeight:700, fontSize:'1.3rem' }}>{tData.numberOfSeatsBooked}</div>
                      </div>
                      {/* Cost */}
                      <div style={{ textAlign:'right', display:'flex', flexDirection:'column', alignItems:'flex-end' }}>
                        <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', textTransform:'uppercase' }}>{t('totalPaid')}</div>
                        <div style={{ fontWeight:800, fontSize:'1.5rem', color:'#22c55e' }}>
                          {tData.cost > 0 ? `₹${tData.cost}` : 'Free'}
                        </div>
                        <button
                          className="btn btn-sm"
                          style={{
                            marginTop: '0.6rem',
                            background: 'rgba(34,197,94,0.15)',
                            border: '1px solid rgba(34,197,94,0.3)',
                            color: '#22c55e',
                            fontWeight: 600,
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            fontFamily: 'Inter'
                          }}
                          onClick={() => {
                            generateTicketPDF({
                              ...tData,
                              busName: bus.name,
                              busNumber: bus.busNumber,
                              from: bus.from,
                              to: bus.to,
                              dateOfDeparture: bus.dateOfDeparture,
                              passengerName: tData.user?.name || user.name || 'Passenger'
                            })
                          }}
                        >
                          {t('downloadPdf')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
