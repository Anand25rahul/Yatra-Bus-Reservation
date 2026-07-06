import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { useTranslation } from 'react-i18next'

export default function ViewBus() {
  const [buses, setBuses]     = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast]     = useState(null)
  const nav = useNavigate()
  const { t } = useTranslation()

  const notify = (msg, type='success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  useEffect(() => { fetchBuses() }, [])

  async function fetchBuses() {
    const admin = JSON.parse(localStorage.getItem('Admin') || '{}')
    setLoading(true)
    try {
      const url = admin?.id ? `/api/buses/find/${admin.id}` : '/api/buses'
      const res = await axios.get(url)
      setBuses(res.data.data || [])
    } catch {
      try {
        const res = await axios.get('/api/buses')
        setBuses(res.data.data || [])
      } catch { notify('Failed to load buses.', 'error') }
    } finally { setLoading(false) }
  }

  async function remove(id, busNo) {
    if (!confirm(`Delete bus #${busNo}?`)) return
    try {
      await axios.delete(`/api/buses/${id}`)
      setBuses(p => p.filter(b => b._id !== id))
      notify(`Bus #${busNo} deleted.`)
    } catch { notify('Cannot delete this bus.', 'error') }
  }

  // Deduplicate buses to get unique fleet list
  const seen = new Set();
  const uniqueBuses = buses.filter(b => {
    const key = `${b.name.toLowerCase()}-${b.busNumber.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ maxWidth:'1020px', margin:'0 auto' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.8rem', flexWrap:'wrap', gap:'1rem' }}>
          <div>
            <h1 style={{ fontSize:'1.8rem', marginBottom:'0.2rem' }}>{t('myBusesHeader')}</h1>
            <p style={{ color:'var(--text-muted)' }}>{uniqueBuses.length} {t('myBuses').toLowerCase()}</p>
          </div>
          <button id="add-bus-nav-btn" className="btn btn-primary" style={{ width:'auto' }} onClick={() => nav('/adminhomepage/addbus')}>
            {t('addNewBusBtn')}
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign:'center', padding:'4rem' }}>
            <div className="spinner" />
            <p style={{ color:'var(--text-muted)', marginTop:'1rem' }}>{t('loadingBuses')}</p>
          </div>
        ) : uniqueBuses.length === 0 ? (
          <div className="glass-card" style={{ textAlign:'center', padding:'3rem' }}>
            <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🚌</div>
            <h3 style={{ marginBottom:'0.5rem' }}>{t('noBuses')}</h3>
            <p style={{ color:'var(--text-muted)', marginBottom:'1.5rem' }}>{t('addFirstBus')}</p>
            <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => nav('/adminhomepage/addbus')}>
              {t('addNewBusBtn')}
            </button>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'0.9rem' }}>
            {uniqueBuses.map(bus => {
              const avail = bus.availableSeats ?? bus.numberOfSeats
              return (
                  <div key={bus._id} className="glass-card" style={{
                    display:'flex', alignItems:'center', justifyContent:'space-between',
                    padding:'1rem 1.4rem', flexWrap:'wrap', gap:'1rem',
                    borderColor:'rgba(108,99,255,0.2)'
                  }}>
                    {/* Icon + Name */}
                    <div style={{ display:'flex', alignItems:'center', gap:'0.9rem', minWidth:'180px' }}>
                      <div style={{ width:'46px', height:'46px', borderRadius:'12px', background:'rgba(108,99,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem' }}>🚌</div>
                      <div>
                        <div style={{ fontWeight:700 }}>{bus.name}</div>
                        <div style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>#{bus.busNumber}</div>
                      </div>
                    </div>

                    {/* Route */}
                    <div style={{ display:'flex', gap:'1.2rem', alignItems:'center' }}>
                      <Col label={t('departure')} value={bus.from} />
                      <span style={{ color:'var(--primary)', fontSize:'1.3rem' }}>→</span>
                      <Col label={t('destination')} value={bus.to} />
                    </div>

                    <Col label={t('date').replace('📅 ', '')} value={bus.dateOfDeparture} />

                    <span className={`badge ${avail > 5 ? 'badge-primary' : 'badge-warning'}`}>💺 {bus.numberOfSeats} {t('seatsText').toLowerCase()}</span>

                    {bus.acSleeperPrice > 0 && <span style={{ fontWeight:700, color:'var(--success)', fontSize:'0.95rem' }}>₹{bus.acSleeperPrice} ({t('acSleeperPrice')})</span>}

                    {/* Actions */}
                    <div style={{ display:'flex', gap:'0.5rem' }}>
                      <button id={`passengers-${bus._id}`} className="btn btn-sm"
                        style={{ background:'rgba(108,99,255,0.18)', border:'1px solid rgba(108,99,255,0.35)', color:'var(--primary)', fontFamily:'Inter', fontWeight:600, cursor:'pointer', padding:'0.5rem 1rem', borderRadius:'8px', fontSize:'0.82rem' }}
                        onClick={() => nav(`/adminhomepage/passengers/${bus._id}`)}>{t('passengersBtn')}</button>
                      <button id={`edit-${bus._id}`} className="btn btn-warning btn-sm"
                        onClick={() => nav(`/adminhomepage/editbus/${bus._id}`)}>{t('editBtn')}</button>
                      <button id={`del-${bus._id}`} className="btn btn-danger btn-sm"
                        onClick={() => remove(bus._id, bus.busNumber)}>{t('deleteBtn')}</button>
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

function Col({ label, value }) {
  return (
    <div style={{ textAlign:'center' }}>
      <div style={{ color:'var(--text-muted)', fontSize:'0.68rem', textTransform:'uppercase', letterSpacing:'0.05em' }}>{label}</div>
      <div style={{ fontWeight:600 }}>{value}</div>
    </div>
  )
}
