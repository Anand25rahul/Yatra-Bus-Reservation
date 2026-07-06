import { useState, useEffect } from 'react'
import axios from 'axios'
import { Toast } from './Login'
import { useTranslation } from 'react-i18next'

export default function Settings() {
  const adminSession = JSON.parse(localStorage.getItem('Admin') || '{}')
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    name: adminSession.name || '',
    phone: adminSession.phone || '',
    gst_number: adminSession.gst_number || '',
    travels_name: adminSession.travels_name || '',
    upiId: adminSession.upiId || '7277772254@pthdfc'
  })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const notify = (msg, type = 'info') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  // Load current admin details from database for up-to-date values
  useEffect(() => {
    if (!adminSession.id) return
    axios.get(`/api/admins/${adminSession.id}`)
      .then(res => {
        const data = res.data.data
        setFormData({
          name: data.name || '',
          phone: data.phone || '',
          gst_number: data.gst_number || '',
          travels_name: data.travels_name || '',
          upiId: data.upiId || '7277772254@pthdfc'
        })
      })
      .catch(() => notify('Failed to load current agency settings.', 'error'))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!adminSession.id) return
    if (formData.upiId && !formData.upiId.includes('@')) {
      return notify(t('validationUpi'), 'error')
    }

    setLoading(true)
    try {
      const res = await axios.put(`/api/admins/${adminSession.id}`, formData)
      const updated = res.data.data
      
      // Update local storage session cache
      const newSession = { ...adminSession, ...updated }
      localStorage.setItem('Admin', JSON.stringify(newSession))
      
      notify(t('toastSaveSuccess'), 'success')
    } catch (err) {
      notify(err.response?.data?.message || t('toastSaveFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-bg" style={{ minHeight: 'calc(100vh - 62px)', padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {toast && <Toast {...toast} />}
      <div style={{ width: '100%', maxWidth: '600px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>{t('paymentSettings')}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{t('paymentSettingsSub')}</p>

        <div className="glass-card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">{t('fullName')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('phoneNumber')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.phone}
                  onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('travelAgencyName')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.travels_name}
                  onChange={e => setFormData(prev => ({ ...prev, travels_name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('gstin')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.gst_number}
                  onChange={e => setFormData(prev => ({ ...prev, gst_number: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label" style={{ fontWeight: 700, color: 'var(--success)' }}>{t('upiAddress')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.upiId}
                  onChange={e => setFormData(prev => ({ ...prev, upiId: e.target.value }))}
                  placeholder="e.g. 7277772254@pthdfc"
                  required
                  style={{ border: '1px solid rgba(34,197,94,0.4)', background: 'rgba(34,197,94,0.03)' }}
                />
                <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.4rem', fontSize: '0.78rem' }}>
                  {t('upiHint')}
                </small>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={loading}>
              {loading ? <span className="spinner spinner-sm" /> : t('saveSettings')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
