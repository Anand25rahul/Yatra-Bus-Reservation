import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'

const FIELDS = [
  { label:'🚌 Bus Name',          name:'name',            type:'text',   placeholder:'e.g. Rajdhani Express' },
  { label:'🔢 Bus Number',        name:'busNumber',       type:'text',   placeholder:'e.g. MH12AB1234' },
  { label:'📍 From',              name:'from',            type:'text',   placeholder:'Departure city' },
  { label:'📍 To',                name:'to',              type:'text',   placeholder:'Destination city' },
  { label:'📅 Date of Departure', name:'dateOfDeparture', type:'date',   placeholder:'' },
  { label:'💺 Number of Seats',   name:'numberOfSeats',   type:'number', placeholder:'e.g. 40' },
  { label:'⭐ AC Sleeper Price',  name:'acSleeperPrice',  type:'number', placeholder:'e.g. 700' },
  { label:'⭐ Non-AC Sleeper Price', name:'nonAcSleeperPrice', type:'number', placeholder:'e.g. 500' },
  { label:'💺 AC Seater Price',   name:'acSeaterPrice',   type:'number', placeholder:'e.g. 600' },
  { label:'💺 Non-AC Seater Price', name:'nonAcSeaterPrice', type:'number', placeholder:'e.g. 400' },
  { label:'📊 GST Tax Rate (%)',  name:'gstPercentage',   type:'number', placeholder:'e.g. 5' },
]

export default function EditBus() {
  const [form, setForm]         = useState({
    name:'', dateOfDeparture:'', busNumber:'', from:'', to:'', numberOfSeats:'',
    acSleeperPrice: '', nonAcSleeperPrice: '', acSeaterPrice: '', nonAcSeaterPrice: '', gstPercentage: ''
  })
  const [loading, setLoading]   = useState(false)
  const [fetching, setFetching] = useState(true)
  const [toast, setToast]       = useState(null)
  const { id } = useParams()
  const nav = useNavigate()

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500) }
  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  useEffect(() => {
    axios.get(`/api/buses/${id}`)
      .then(res => {
        const b = res.data.data
        setForm({
          name: b.name || '',
          dateOfDeparture: b.dateOfDeparture || '',
          busNumber: b.busNumber || '',
          from: b.from || '',
          to: b.to || '',
          numberOfSeats: b.numberOfSeats || '',
          acSleeperPrice: b.acSleeperPrice || '',
          nonAcSleeperPrice: b.nonAcSleeperPrice || '',
          acSeaterPrice: b.acSeaterPrice || '',
          nonAcSeaterPrice: b.nonAcSeaterPrice || '',
          gstPercentage: b.gstPercentage || ''
        })
      })
      .catch(() => notify('Failed to load bus details.'))
      .finally(() => setFetching(false))
  }, [id])

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.put(`/api/buses/${id}`, form)
      notify('Bus updated successfully!', 'success')
      setTimeout(() => nav('/adminhomepage/viewbus'), 1400)
    } catch (err) {
      notify(err.response?.data?.message || 'Update failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem', display:'flex', justifyContent:'center' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width:'100%', maxWidth:'600px' }}>
        <div style={{ marginBottom:'1.8rem' }}>
          <h1 style={{ fontSize:'1.8rem', marginBottom:'0.2rem' }}>✏️ Edit Bus</h1>
          <p style={{ color:'var(--text-muted)' }}>Update information for Bus ID #{id}</p>
        </div>

        <div className="glass-card">
          {fetching ? (
            <div style={{ textAlign:'center', padding:'2.5rem' }}>
              <div className="spinner" />
              <p style={{ color:'var(--text-muted)', marginTop:'1rem' }}>Loading bus data…</p>
            </div>
          ) : (
            <form onSubmit={submit} id="edit-bus-form" noValidate>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1.2rem' }}>
                {FIELDS.map(f => (
                  <div className="form-group" key={f.name}>
                    <label className="form-label">{f.label}</label>
                    <input
                      id={`eb-${f.name}`}
                      type={f.type}
                      name={f.name}
                      className="form-input"
                      placeholder={f.placeholder}
                      value={form[f.name]}
                      onChange={onChange}
                      required
                      min={f.type === 'number' ? 0 : undefined}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.4rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => nav('/adminhomepage/viewbus')}>Cancel</button>
                <button id="edit-bus-submit" type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner spinner-sm"/> : '💾 Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
