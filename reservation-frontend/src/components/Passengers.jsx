import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'

export default function Passengers() {
  const { id }  = useParams()   // busId
  const nav     = useNavigate()
  const [bus, setBus]             = useState(null)
  const [tickets, setTickets]     = useState([])
  const [loading, setLoading]     = useState(true)
  const [toast, setToast]         = useState(null)

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  useEffect(() => {
    Promise.all([
      axios.get(`/api/buses/${id}`),
      axios.get(`/api/tickets/bus/${id}`)
    ])
      .then(([busRes, ticketsRes]) => {
        setBus(busRes.data.data)
        setTickets(ticketsRes.data.data || [])
      })
      .catch(() => notify('Failed to load passenger data.'))
      .finally(() => setLoading(false))
  }, [id])

  const totalBooked   = tickets.reduce((sum, t) => sum + (t.numberOfSeatsBooked || 0), 0)
  const totalRevenue  = tickets.reduce((sum, t) => sum + (t.cost || 0), 0)

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ maxWidth:'900px', margin:'0 auto' }}>

        {/* Back + Header */}
        <button onClick={() => nav(-1)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', marginBottom:'1rem', fontSize:'0.875rem' }}>← Back</button>
        <div style={{ marginBottom:'1.8rem' }}>
          <h1 style={{ fontSize:'1.8rem', marginBottom:'0.25rem' }}>👥 Passengers</h1>
          {bus && <p style={{ color:'var(--text-muted)' }}>{bus.name} — {bus.from} → {bus.to} ({bus.dateOfDeparture})</p>}
        </div>

        {loading ? (
          <div style={{ textAlign:'center', padding:'4rem' }}>
            <div className="spinner" />
            <p style={{ color:'var(--text-muted)', marginTop:'1rem' }}>Loading passengers…</p>
          </div>
        ) : (
          <>
            {/* Stats Row */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'2rem' }}>
              <StatCard icon="🎟️" label="Total Bookings" value={tickets.length} color="var(--primary)" />
              <StatCard icon="💺" label="Seats Booked" value={totalBooked} color="var(--warning)" />
              <StatCard icon="💰" label="Total Revenue" value={totalRevenue > 0 ? `₹${totalRevenue}` : '—'} color="var(--success)" />
            </div>

            {/* Passengers Table */}
            {tickets.length === 0 ? (
              <div className="glass-card" style={{ textAlign:'center', padding:'3rem' }}>
                <div style={{ fontSize:'3.5rem', marginBottom:'1rem' }}>👥</div>
                <h3 style={{ marginBottom:'0.5rem' }}>No bookings yet</h3>
                <p style={{ color:'var(--text-muted)' }}>No one has booked this bus yet.</p>
              </div>
            ) : (
              <div className="glass-card" style={{ padding:'0', overflow:'hidden' }}>
                <div style={{ padding:'1.2rem 1.5rem', borderBottom:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <h3 style={{ margin:0, fontSize:'1rem' }}>Booking List</h3>
                  <span className="badge badge-primary">{tickets.length} passengers</span>
                </div>
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ background:'rgba(255,255,255,0.04)' }}>
                        {['#', 'Name', 'Email', 'Phone', 'Seats', 'Cost', 'Booked On', 'Status'].map(h => (
                          <th key={h} style={{ padding:'0.8rem 1rem', textAlign:'left', color:'var(--text-muted)', fontSize:'0.75rem', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((t, i) => {
                        const u = t.user || {}
                        return (
                          <tr key={t.id} style={{ borderTop:'1px solid var(--glass-border)', transition:'background 0.15s' }}
                            onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.04)'}
                            onMouseLeave={e => e.currentTarget.style.background='transparent'}
                          >
                            <td style={td}>{i + 1}</td>
                            <td style={{ ...td, fontWeight:600 }}>{u.name || '—'}</td>
                            <td style={{ ...td, color:'var(--text-muted)', fontSize:'0.85rem' }}>{u.email || '—'}</td>
                            <td style={{ ...td, color:'var(--text-muted)', fontSize:'0.85rem' }}>{u.phone || '—'}</td>
                            <td style={td}><span className="badge badge-primary">💺 {t.numberOfSeatsBooked}</span></td>
                            <td style={{ ...td, fontWeight:700, color:t.cost > 0 ? '#22c55e' : 'var(--text-muted)' }}>
                              {t.cost > 0 ? `₹${t.cost}` : 'Free'}
                            </td>
                            <td style={{ ...td, color:'var(--text-muted)', fontSize:'0.85rem' }}>{t.dateOfBooking}</td>
                            <td style={td}>
                              <span style={{
                                padding:'0.25rem 0.7rem', borderRadius:'50px', fontSize:'0.72rem', fontWeight:700,
                                background: t.status === 'BOOKED' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                                color: t.status === 'BOOKED' ? '#22c55e' : '#ef4444',
                                border: `1px solid ${t.status === 'BOOKED' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`
                              }}>
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

const td = { padding:'0.85rem 1rem', fontSize:'0.88rem' }

function StatCard({ icon, label, value, color }) {
  return (
    <div className="glass-card" style={{ padding:'1.2rem', textAlign:'center' }}>
      <div style={{ fontSize:'1.8rem', marginBottom:'0.5rem' }}>{icon}</div>
      <div style={{ fontSize:'1.6rem', fontWeight:800, color }}>{value}</div>
      <div style={{ color:'var(--text-muted)', fontSize:'0.78rem', marginTop:'0.25rem', textTransform:'uppercase', letterSpacing:'0.05em' }}>{label}</div>
    </div>
  )
}
