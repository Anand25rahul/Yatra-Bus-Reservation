import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Toast } from './Login'
import { useTranslation } from 'react-i18next'

export default function AddBus() {
  const nav = useNavigate()
  const { t } = useTranslation()
  const admin = JSON.parse(localStorage.getItem('Admin') || '{}')

  const [form, setForm] = useState({
    name: '',
    scheduleType: 'specific',
    dateOfDeparture: '',
    startDate: '',
    endDate: '',
    busNumber: '',
    from: '',
    to: '',
    numberOfSeats: '',
    acSleeperPrice: '',
    nonAcSleeperPrice: '',
    acSeaterPrice: '',
    nonAcSeaterPrice: '',
    gstPercentage: '5'
  })
  const [loading, setLoading] = useState(false)
  const [toast, setToast]     = useState(null)

  const notify = (msg, type='error') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500) }
  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    if (!admin?.id) return notify('Session expired. Please login again.')

    // Validations
    if (!form.name || !form.busNumber || !form.from || !form.to || !form.numberOfSeats) {
      return notify('Please fill all basic route and capacity fields.')
    }

    // If scheduleType is specific and date is not selected, it will default to Daily on the backend

    if (form.scheduleType === 'daily') {
      if (!form.startDate || !form.endDate) {
        return notify('Please choose both start and end dates.')
      }
      if (new Date(form.startDate) > new Date(form.endDate)) {
        return notify('Start date cannot be after end date.')
      }
    }

    setLoading(true)
    try {
      await axios.post(`/api/buses/${admin.id}`, form)
      notify('Buses scheduled successfully!', 'success')
      setTimeout(() => nav('/adminhomepage/viewbus'), 1400)
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to schedule bus.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-bg" style={{ minHeight:'calc(100vh - 62px)', padding:'2rem', display:'flex', justifyContent:'center' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width:'100%', maxWidth:'600px' }}>
        <div style={{ marginBottom:'1.8rem' }}>
          <h1 style={{ fontSize:'1.8rem', marginBottom:'0.2rem' }}>{t('addNewBus')}</h1>
          <p style={{ color:'var(--text-muted)' }}>{t('addBusSub')}</p>
        </div>

        <div className="glass-card">
          <form onSubmit={submit} id="add-bus-form" noValidate>
            
            {/* Schedule type options */}
            <div className="form-group" style={{ marginBottom: '1.2rem' }}>
              <label className="form-label">{t('scheduleType')}</label>
              <select name="scheduleType" className="form-input" value={form.scheduleType} onChange={onChange}>
                <option value="specific">{t('specificDate')}</option>
                <option value="daily">{t('dailyRecurrent')}</option>
              </select>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1.2rem' }}>
              {/* Route & Name */}
              <div className="form-group">
                <label className="form-label">{t('busNameLabel')}</label>
                <input id="ab-name" type="text" name="name" className="form-input" placeholder="e.g. Rajdhani Express" value={form.name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">{t('busNumberLabel')}</label>
                <input id="ab-busNumber" type="text" name="busNumber" className="form-input" placeholder="e.g. MH12AB1234" value={form.busNumber} onChange={onChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">{t('fromLabel')}</label>
                <input id="ab-from" type="text" name="from" className="form-input" placeholder={t('departureCity')} value={form.from} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">{t('toLabel')}</label>
                <input id="ab-to" type="text" name="to" className="form-input" placeholder={t('destinationCity')} value={form.to} onChange={onChange} required />
              </div>

              {/* Dynamic dates based on Schedule Selection */}
              {form.scheduleType === 'specific' ? (
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">{t('dateLabel')}</label>
                  <input id="ab-dateOfDeparture" type="date" name="dateOfDeparture" className="form-input" value={form.dateOfDeparture} onChange={onChange} required />
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label">📅 {t('startDate')}</label>
                    <input id="ab-startDate" type="date" name="startDate" className="form-input" value={form.startDate} onChange={onChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">📅 {t('endDate')}</label>
                    <input id="ab-endDate" type="date" name="endDate" className="form-input" value={form.endDate} onChange={onChange} required />
                  </div>
                </>
              )}

              {/* Capacity & Price points */}
              <div className="form-group">
                <label className="form-label">{t('seatsLabel')}</label>
                <input id="ab-numberOfSeats" type="number" name="numberOfSeats" className="form-input" placeholder="e.g. 40" value={form.numberOfSeats} onChange={onChange} required min="1" />
              </div>
              <div className="form-group">
                <label className="form-label">{t('gstLabel')}</label>
                <input id="ab-gstPercentage" type="number" name="gstPercentage" className="form-input" placeholder="e.g. 5" value={form.gstPercentage} onChange={onChange} required min="0" />
              </div>

              <div className="form-group">
                <label className="form-label">{t('acSleeperLabel')}</label>
                <input id="ab-acSleeperPrice" type="number" name="acSleeperPrice" className="form-input" placeholder="e.g. 700" value={form.acSleeperPrice} onChange={onChange} min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">{t('nonAcSleeperLabel')}</label>
                <input id="ab-nonAcSleeperPrice" type="number" name="nonAcSleeperPrice" className="form-input" placeholder="e.g. 500" value={form.nonAcSleeperPrice} onChange={onChange} min="0" />
              </div>

              <div className="form-group">
                <label className="form-label">{t('acSeaterLabel')}</label>
                <input id="ab-acSeaterPrice" type="number" name="acSeaterPrice" className="form-input" placeholder="e.g. 600" value={form.acSeaterPrice} onChange={onChange} min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">{t('nonAcSeaterLabel')}</label>
                <input id="ab-nonAcSeaterPrice" type="number" name="nonAcSeaterPrice" className="form-input" placeholder="e.g. 400" value={form.nonAcSeaterPrice} onChange={onChange} min="0" />
              </div>
            </div>

            <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.8rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => nav('/adminhomepage/viewbus')}>{t('cancel')}</button>
              <button id="add-bus-btn" type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner spinner-sm"/> : t('addBusBtn')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
