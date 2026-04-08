'use client'

import { useState, useEffect } from 'react'
import { X, Repeat } from 'lucide-react'

interface Category {
  id: number
  name: string
}

interface RecurringModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function RecurringModal({ isOpen, onClose, onSuccess }: RecurringModalProps) {
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      fetch('/api/categories?type=expense')
        .then(res => res.json())
        .then(data => setCategories(data))
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      category_id: parseInt(formData.get('category_id') as string),
      amount: parseFloat(formData.get('amount') as string),
      description: formData.get('description'),
      frequency: formData.get('frequency'),
      next_date: formData.get('next_date')
    }

    try {
      const res = await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (res.ok) {
        onSuccess()
        onClose()
      } else {
        const err = await res.json()
        setError(err.error || 'เกิดข้อผิดพลาด')
      }
    } catch (err) {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="card modal-content" style={{ maxWidth: '450px', width: '90%' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="sidebar-logo-icon" style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--color-neon-purple), #7c3aed)' }}>
              <Repeat size={18} />
            </div>
            <h2 className="chart-card-title" style={{ marginBottom: 0 }}>เพิ่มรายการประจำ</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={18} /></button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}
          
          <div className="form-group">
            <label className="form-label">ชื่อรายการ / คำอธิบาย</label>
            <input name="description" type="text" className="form-input" placeholder="เช่น ค่าสมาชิก Netflix, ค่าเช่าบ้าน" required />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">ยอดเงิน (บาท)</label>
              <input name="amount" type="number" className="form-input" placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label className="form-label">ความถี่</label>
              <select name="frequency" className="form-select" required>
                <option value="monthly">รายเดือน</option>
                <option value="weekly">รายสัปดาห์</option>
                <option value="daily">รายวัน</option>
                <option value="yearly">รายปี</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">หมวดหมู่</label>
              <select name="category_id" className="form-select" required>
                <option value="">-- เลือกหมวดหมู่ --</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">วันที่เริ่ม / ครั้งถัดไป</label>
              <input name="next_date" type="date" className="form-input" required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'บันทึกรายการประจำ'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
      `}</style>
    </div>
  )
}
