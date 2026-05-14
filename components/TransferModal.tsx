'use client'

import { useEffect, useState } from 'react'
import { X, ArrowLeftRight } from 'lucide-react'
import type { AccountWithBalance } from '@/types'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function TransferModal({ isOpen, onClose, onSuccess }: Props) {
  const [accounts, setAccounts] = useState<AccountWithBalance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    fetch('/api/accounts')
      .then(r => r.json())
      .then(data => Array.isArray(data) && setAccounts(data.filter((a: AccountWithBalance) => !a.is_archived)))
      .catch(() => {})
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    const data = {
      from_account_id: Number(fd.get('from_account_id')),
      to_account_id: Number(fd.get('to_account_id')),
      amount: parseFloat(fd.get('amount') as string),
      transaction_date: fd.get('transaction_date'),
      description: fd.get('description'),
    }
    if (data.from_account_id === data.to_account_id) {
      setError('บัญชีต้นทางกับปลายทางต้องไม่ใช่บัญชีเดียวกัน')
      setLoading(false)
      return
    }
    try {
      const res = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        ;(e.target as HTMLFormElement).reset()
        onSuccess()
        onClose()
      } else {
        const err = await res.json()
        setError(err.error || 'เกิดข้อผิดพลาด')
      }
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="card modal-content modal-md">
        <div className="modal-header">
          <div className="modal-title-row">
            <div className="modal-title-icon">
              <ArrowLeftRight size={18} />
            </div>
            <h2 className="chart-card-title modal-title">โอนระหว่างบัญชี</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">จากบัญชี</label>
              <select name="from_account_id" className="form-select" required>
                <option value="">-- เลือกบัญชี --</option>
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} (฿{a.balance.toLocaleString('th-TH', { maximumFractionDigits: 2 })})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ไปยังบัญชี</label>
              <select name="to_account_id" className="form-select" required>
                <option value="">-- เลือกบัญชี --</option>
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">จำนวนเงิน ฿</label>
              <input
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                className="form-input"
                placeholder="0.00"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">วันที่</label>
              <input
                name="transaction_date"
                type="date"
                className="form-input"
                required
                defaultValue={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">รายละเอียด (ตัวเลือก)</label>
            <input
              name="description"
              type="text"
              className="form-input"
              placeholder="เช่น โอนไปจ่ายบัตร, ฝากออมทรัพย์"
            />
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'โอนเงิน'}
          </button>
        </form>
      </div>
    </div>
  )
}
