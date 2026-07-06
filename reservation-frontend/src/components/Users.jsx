import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { generateTicketPDF } from '../utils/ticketPDF'
import { useTranslation } from 'react-i18next'

export default function Users() {
  const nav = useNavigate()
  const { t } = useTranslation()

  const [users, setUsers]         = useState([])
  
  // Selection details
  const [selectedItem, setSelected] = useState(null)
  const [history, setHistory]       = useState([]) // booking history for users
  
  const [loadingList, setLoadingList] = useState(true)
  const [loadingDetails, setLDetails] = useState(false)
  const [toast, setToast]             = useState(null)

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  // Load users list
  useEffect(() => {
    setLoadingList(true)
    axios.get('/api/users')
      .then(res => setUsers(res.data.data || []))
      .catch(() => notify('Failed to fetch travelers list.'))
      .finally(() => setLoadingList(false))
  }, [])

  // Select Item
  function handleSelect(item) {
    setSelected(item)
    setLDetails(true)
    setHistory([])

    // Fetch user booking tickets
    axios.get(`/api/tickets/user/${item._id}`)
      .then(res => setHistory(res.data.data || []))
      .catch(() => notify('Failed to load traveler ticket history.'))
      .finally(() => setLDetails(false))
  }

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ maxWidth:'1100px', margin:'0 auto' }}>

        {/* Directory header */}
        <div style={{ marginBottom:'2rem' }}>
          <h1 style={{ fontSize:'1.8rem', marginBottom:'0.25rem' }}>{t('travelersDir')}</h1>
          <p style={{ color:'var(--text-muted)' }}>{t('travelersDirSub')}</p>
        </div>

        {loadingList ? (
          <div style={{ textAlign:'center', padding:'4rem' }}>
            <div className="spinner" />
            <p style={{ color:'var(--text-muted)', marginTop:'1rem' }}>{t('loadingTickets')}</p>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns: selectedItem ? '1fr 1.2fr' : '1fr', gap:'2rem', transition:'all 0.3s' }}>
            
            {/* Left list — Travelers */}
            <div>
              <div className="glass-card" style={{ padding:0, overflow:'hidden', borderColor:'rgba(108,99,255,0.15)' }}>
                <div style={{ padding:'1.2rem 1.5rem', borderBottom:'1px solid var(--glass-border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h3 style={{ margin:0, fontSize:'1.05rem' }}>{t('registeredPassengers')}</h3>
                  <span className="badge badge-primary">{users.length} {t('total')}</span>
                </div>

                <div style={{ maxHeight:'600px', overflowY:'auto' }}>
                  {users.length === 0 ? (
                    <div style={{ padding:'3rem', textAlign:'center', color:'var(--text-muted)' }}>{t('noTravelers')}</div>
                  ) : (
                    users.map(u => (
                      <ListItem
                        key={u._id}
                        selected={selectedItem?._id === u._id}
                        title={u.name}
                        sub1={`📧 ${u.email}`}
                        sub2={`📱 ${u.phone}`}
                        tag={`${t('age')}: ${u.age} (${u.gender[0]})`}
                        onClick={() => handleSelect(u)}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right side — Details and booking history */}
            {selectedItem && (
              <div>
                <div className="glass-card" style={{ borderColor:'rgba(255,101,132,0.25)', position:'sticky', top:'80px' }}>
                  
                  {/* Close action */}
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1.5rem' }}>
                    <div>
                      <h2 style={{ fontSize:'1.4rem', margin:0 }}>{selectedItem.name}</h2>
                      <span className="badge badge-success" style={{ marginTop:'0.4rem', display:'inline-block' }}>✓ {t('status')}: {selectedItem.status}</span>
                    </div>
                    <button onClick={() => setSelected(null)} style={{ background:'rgba(255,255,255,0.06)', border:'none', width:'30px', height:'30px', borderRadius:'50%', cursor:'pointer', color:'#fff', fontWeight:700 }}>✕</button>
                  </div>

                  {/* Profile properties */}
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', background:'rgba(255,255,255,0.03)', padding:'1.1rem', borderRadius:'12px', marginBottom:'1.8rem', fontSize:'0.88rem' }}>
                    <div><span style={{ color:'var(--text-muted)' }}>{t('email')}:</span> <br/> <b>{selectedItem.email}</b></div>
                    <div><span style={{ color:'var(--text-muted)' }}>{t('phone')}:</span> <br/> <b>{selectedItem.phone}</b></div>
                    <div><span style={{ color:'var(--text-muted)' }}>{t('gender')}:</span> <br/> <b>{selectedItem.gender}</b></div>
                    <div><span style={{ color:'var(--text-muted)' }}>{t('age')}:</span> <br/> <b>{selectedItem.age} years</b></div>
                  </div>

                  {/* Booking History */}
                  <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>{t('bookingHistory')}</h3>
                  
                  {loadingDetails ? (
                    <Loader msg={t('loadingTickets')} />
                  ) : history.length === 0 ? (
                    <EmptyBox text={t('noTicketReservations')} />
                  ) : (
                    <div style={scrollList}>
                      {history.map(tData => {
                        const bus = tData.bus || {}
                        return (
                          <div key={tData._id || tData.id} style={recordCard}>
                            <div>
                              <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{bus.name || 'Bus'}</div>
                              <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginTop:'0.15rem' }}>
                                {bus.from} → {bus.to} ({bus.dateOfDeparture})
                              </div>
                              <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:'0.1rem' }}>
                                {t('seatsBooked')}: <b>{tData.numberOfSeatsBooked}</b> | Paid: <b style={{ color:'#22c55e' }}>₹{tData.cost}</b>
                              </div>
                            </div>

                            <button
                              className="btn btn-sm"
                              style={pdfBtnStyle}
                              onClick={() => generateTicketPDF({
                                ...tData,
                                busName: bus.name,
                                busNumber: bus.busNumber,
                                from: bus.from,
                                to: bus.to,
                                dateOfDeparture: bus.dateOfDeparture,
                                passengerName: selectedItem.name
                              })}
                            >
                              📥 PDF
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  )
}

/* ── UI sub-components ── */
function ListItem({ selected, title, sub1, sub2, tag, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding:'1.1rem 1.5rem',
        borderBottom:'1px solid var(--glass-border)',
        cursor:'pointer',
        background: selected ? 'rgba(108,99,255,0.15)' : 'transparent',
        borderLeft: selected ? '4px solid var(--primary)' : '4px solid transparent',
        transition:'all 0.2s'
      }}
      onMouseEnter={e => { if(!selected) e.currentTarget.style.background='rgba(255,255,255,0.03)' }}
      onMouseLeave={e => { if(!selected) e.currentTarget.style.background='transparent' }}
    >
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ fontWeight:600, fontSize:'0.95rem' }}>{title}</div>
        <span style={{ fontSize:'0.75rem', color:'var(--text-muted)', textTransform:'capitalize' }}>{tag}</span>
      </div>
      <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:'0.2rem' }}>{sub1}</div>
      {sub2 && <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:'0.1rem' }}>{sub2}</div>}
    </div>
  )
}

function Loader({ msg }) {
  return (
    <div style={{ textAlign:'center', padding:'2rem' }}>
      <div className="spinner spinner-sm" />
      <p style={{ color:'var(--text-muted)', marginTop:'0.6rem', fontSize:'0.85rem' }}>{msg}</p>
    </div>
  )
}

function EmptyBox({ text }) {
  return (
    <div style={{ padding:'2.5rem', textAlign:'center', background:'rgba(255,255,255,0.02)', borderRadius:'12px', color:'var(--text-muted)' }}>
      {text}
    </div>
  )
}

const scrollList = { display:'flex', flexDirection:'column', gap:'0.8rem', maxHeight:'300px', overflowY:'auto', paddingRight:'4px' }
const recordCard = { padding:'0.9rem 1.1rem', background:'rgba(255,255,255,0.04)', border:'1px solid var(--glass-border)', borderRadius:'10px', display:'flex', justifyContent:'space-between', alignItems:'center' }
const pdfBtnStyle = { background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer', padding: '4px 8px', fontFamily: 'Inter' }
