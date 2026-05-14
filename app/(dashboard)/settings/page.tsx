'use client'

import { useEffect, useState } from 'react'
import { Settings as SettingsIcon, Save } from 'lucide-react'
import { supportedCurrencies } from '@/lib/format'

interface UserProfile {
  id: number
  name: string
  email: string
  default_currency: string
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/user')
      .then(r => r.json())
      .then(d => {
        if (!d.error) setProfile(d)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')
    const fd = new FormData(e.currentTarget)
    const data = {
      name: fd.get('name'),
      default_currency: fd.get('default_currency'),
    }
    try {
      const res = await fetch('/api/user', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        setMessage('บันทึกการตั้งค่าเรียบร้อย')
        setProfile(p => p ? { ...p, ...data } as UserProfile : p)
      } else {
        const err = await res.json()
        setError(err.error || 'เกิดข้อผิดพลาด')
      }
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="page-container page-loading">
        <span className="spinner spinner-lg"></span>
      </div>
    )
  }

  if (!profile) return <div className="page-container">ไม่พบข้อมูลผู้ใช้</div>

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">
          <SettingsIcon size={28} className="page-title-icon" /> ตั้งค่า
        </h1>
        <p className="page-subtitle">จัดการโปรไฟล์และการแสดงผลของคุณ</p>
      </header>

      <form className="card settings-card" onSubmit={handleSubmit}>
        {message && <div className="settings-banner settings-banner-ok">{message}</div>}
        {error && <div className="login-error">{error}</div>}

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">ชื่อ</label>
            <input
              name="name"
              className="form-input"
              defaultValue={profile.name}
              required
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label className="form-label">อีเมล</label>
            <input className="form-input" value={profile.email} disabled />
          </div>

          <div className="form-group">
            <label className="form-label">สกุลเงินหลัก</label>
            <select
              name="default_currency"
              className="form-select"
              defaultValue={profile.default_currency || 'THB'}
              required
            >
              {supportedCurrencies().map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <span className="spinner"></span> : <><Save size={16} /><span>บันทึก</span></>}
        </button>
      </form>
    </div>
  )
}
