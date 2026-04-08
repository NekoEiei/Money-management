'use client'

import { useState } from 'react'
import { X, Target } from 'lucide-react'

interface GoalModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function GoalModal({ isOpen, onClose, onSuccess }: GoalModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name'),
      target_amount: parseFloat(formData.get('target_amount') as string),
      current_amount: parseFloat(formData.get('current_amount') as string) || 0,
      color: formData.get('color'),
      target_date: formData.get('target_date') || null
    }

    try {
      const res = await fetch('/api/goals', {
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
            <div className="sidebar-logo-icon" style={{ width: '32px', height: '32px' }}>
              <Target size={18} />
            </div>
            <h2 className="chart-card-title" style={{ marginBottom: 0 }}>สร้างเป้าหมายการออม</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={18} /></button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}
          
          <div className="form-group">
            <label className="form-label">ชื่อเป้าหมาย</label>
            <input name="name" type="text" className="form-input" placeholder="เช่น ซื้อรองเท้าใหม่, เที่ยวญี่ปุ่น" required />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">ยอดที่ต้องการ (บาท)</label>
              <input name="target_amount" type="number" className="form-input" placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label className="form-label">เงินออมที่มีแล้ว (ถ้ามี)</label>
              <input name="current_amount" type="number" className="form-input" placeholder="0.00" />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">วันที่คาดว่าจะสำเร็จ</label>
              <input name="target_date" type="date" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">สีประจำเป้าหมาย</label>
              <input name="color" type="color" className="form-input" defaultValue="#bc13fe" style={{ height: '42px', padding: '4px' }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'สร้างเป้าหมาย'}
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
          animation: fadeIn 0.2s ease-out;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  )
}
