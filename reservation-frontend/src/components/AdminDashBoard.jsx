import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { useTranslation } from 'react-i18next'

export default function AdminDashBoard() {
  const { t } = useTranslation()
  const [from, setFrom]   = useState('')
  const [to, setTo]       = useState('')
  const [date, setDate]   = useState('')
  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [toast, setToast] = useState(null)
  const nav = useNavigate()

  const admin = JSON.parse(localStorage.getItem('Admin') || '{}')
  const user  = JSON.parse(localStorage.getItem('User') || '{}')

  const queryParams = new URLSearchParams(window.location.search)
  const bookForUserId = queryParams.get('bookForUserId') || ''

  const notify = (msg, type = 'info') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  // Load all buses by default on initial mount
  useEffect(() => {
    setLoading(true)
    axios.get('/api/buses')
      .then(res => {
        setBuses(res.data.data || [])
        setSearched(true)
      })
      .catch(() => notify('Failed to load available buses.', 'error'))
      .finally(() => setLoading(false))
  }, [])

  async function search(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await axios.get(`/api/buses?from=${from}&to=${to}&dateOfDeparture=${date}`)
      const data = res.data.data || []
      setBuses(data)
      setSearched(true)
      if (!data.length) notify('No buses found for this route.', 'info')
    } catch {
      notify('Search failed. Try again.', 'error')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem' }}>
      {toast && <Toast {...toast} />}
      <div style={{ maxWidth:'940px', margin:'0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom:'1.8rem' }}>
          <h1 style={{ fontSize:'1.8rem', marginBottom:'0.2rem' }}>{t('searchBuses')}</h1>
          <p style={{ color:'var(--text-muted)' }}>{t('searchBusesSub')}</p>
        </div>

        {/* Search Form */}
        <div className="glass-card" style={{ marginBottom:'2rem', padding:'1.5rem' }}>
          <form onSubmit={search} id="search-form">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr auto', gap:'1rem', alignItems:'flex-end' }}>
              <Field label={t('from')}  id="s-from" value={from} onChange={e=>setFrom(e.target.value)}  placeholder={t('departureCity')} />
              <Field label={t('to')}    id="s-to"   value={to}   onChange={e=>setTo(e.target.value)}    placeholder={t('destinationCity')} />
              <div>
                <label className="form-label">{t('date')}</label>
                <input id="s-date" type="date" className="form-input" value={date} onChange={e=>setDate(e.target.value)} required />
              </div>
              <button id="search-btn" type="submit" className="btn btn-primary" disabled={loading}
                style={{ width:'auto', padding:'0.78rem 1.6rem', height:'45px', whiteSpace:'nowrap' }}>
                {loading ? <span className="spinner spinner-sm"/> : t('search')}
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {searched && (() => {
          const seen = new Set();
          const uniqueBuses = buses.filter(b => {
            const key = `${b.name.toLowerCase()}-${b.busNumber.toLowerCase()}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });

          return (
            <>
              <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', marginBottom:'1rem' }}>
                {uniqueBuses.length} {t('resultsFound')}
              </p>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.9rem' }}>
                {uniqueBuses.map(b => (
                  <BusCard
                    key={b._id}
                    bus={b}
                    canBook={!!user.id}
                    onBook={() => nav(`/adminhomepage/bookbus/${b._id}${bookForUserId ? `?userId=${bookForUserId}` : ''}`)}
                    t={t}
                  />
                ))}
              </div>
            </>
          );
        })()}

        {!searched && (
          <div style={{ textAlign:'center', padding:'4rem 0', color:'var(--text-muted)' }}>
            <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🗺️</div>
            <p>{t('enterRoute')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, id, value, onChange, placeholder }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      <input id={id} type="text" className="form-input" placeholder={placeholder} value={value} onChange={onChange} required />
    </div>
  )
}

function BusCard({ bus, onBook, canBook, t }) {
  const avail = bus.availableSeats ?? bus.numberOfSeats
  return (
    <div className="glass-card" style={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'1rem 1.4rem', flexWrap:'wrap', gap:'1rem', borderColor:'rgba(108,99,255,0.2)'
    }}>
      {/* Icon + Name */}
      <div style={{ display:'flex', alignItems:'center', gap:'0.9rem', minWidth:'170px' }}>
        <div style={{ width:'46px', height:'46px', borderRadius:'12px', background:'rgba(108,99,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem' }}>🚌</div>
        <div>
          <div style={{ fontWeight:700 }}>{bus.name}</div>
          <div style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>#{bus.busNumber}</div>
        </div>
      </div>

      {/* Route */}
      <div style={{ display:'flex', gap:'1.2rem', alignItems:'center' }}>
        <RouteCol label={t('from').replace('📍 ', '')} value={bus.from} />
        <span style={{ color:'var(--primary)', fontSize:'1.3rem' }}>→</span>
        <RouteCol label={t('to').replace('📍 ', '')} value={bus.to} />
      </div>

      <RouteCol label={t('date').replace('📅 ', '')} value={bus.dateOfDeparture} />

      <span className={`badge ${avail > 5 ? 'badge-success' : avail > 0 ? 'badge-warning' : 'badge-danger'}`}>
        💺 {avail} {t('left')}
      </span>

      {bus.acSleeperPrice > 0 && <span style={{ fontWeight:700, color:'var(--success)', fontSize:'0.95rem' }} title="AC Sleeper price">₹{bus.acSleeperPrice} ({t('acSleeperPrice')})</span>}

      {canBook && (
        <button id={`book-${bus._id}`} className="btn btn-primary btn-sm" style={{ width:'auto' }} onClick={onBook}>
          {t('bookNow')}
        </button>
      )}
    </div>
  )
}

function RouteCol({ label, value }) {
  return (
    <div style={{ textAlign:'center' }}>
      <div style={{ color:'var(--text-muted)', fontSize:'0.68rem', textTransform:'uppercase', letterSpacing:'0.05em' }}>{label}</div>
      <div style={{ fontWeight:600, fontSize:'0.95rem' }}>{value}</div>
    </div>
  )
}
