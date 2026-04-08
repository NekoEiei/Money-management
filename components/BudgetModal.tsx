'use client'

import { useState, useEffect } from 'react'
import { X, WalletCards } from 'lucide-react'

interface Category {
  id: number
  name: string
}

interface BudgetModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function BudgetModal({ isOpen, onClose, onSuccess }: BudgetModalProps) {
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
      limit_amount: parseFloat(formData.get('limit_amount') as string)
    }

    try {
      const res = await fetch('/api/budgets', {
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
      <div className="card modal-content" style={{ maxWidth: '400px', width: '90%' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="sidebar-logo-icon" style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--color-accent), #0891b2)' }}>
              <WalletCards size={18} />
            </div>
            <h2 className="chart-card-title" style={{ marginBottom: 0 }}>ตั้งงบประมาณรายเดือน</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={18} /></button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}
          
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
            <label className="form-label">งบประมาณต่อเดือน (บาท)</label>
            <input name="limit_amount" type="number" className="form-input" placeholder="0.00" required />
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading} style={{ background: 'linear-gradient(135deg, var(--color-accent), #0891b2)', boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)' }}>
            {loading ? <span className="spinner"></span> : 'บันทึกงบประมาณ'}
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
