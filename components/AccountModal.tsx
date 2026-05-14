'use client'

import { useState } from 'react'
import { X, Wallet } from 'lucide-react'
import { supportedCurrencies } from '@/lib/format'
import type { Account } from '@/types'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  account?: Account
}

const TYPES: { value: Account['type']; label: string }[] = [
  { value: 'cash', label: 'เงินสด' },
  { value: 'bank', label: 'ธนาคาร' },
  { value: 'credit', label: 'บัตรเครดิต' },
  { value: 'ewallet', label: 'E-Wallet' },
  { value: 'investment', label: 'ลงทุน' },
  { value: 'other', label: 'อื่นๆ' },
]

export default function AccountModal({ isOpen, onClose, onSuccess, account }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const fd = new FormData(e.currentTarget)
    const data = {
      id: account?.id,
      name: fd.get('name'),
      type: fd.get('type'),
      icon: fd.get('icon') || 'Wallet',
      color: fd.get('color'),
      opening_balance: parseFloat(fd.get('opening_balance') as string) || 0,
      currency: fd.get('currency') || 'THB',
    }

    try {
      const res = await fetch('/api/accounts', {
        method: account ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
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
              <Wallet size={18} />
            </div>
            <h2 className="chart-card-title modal-title">
              {account ? 'แก้ไขบัญชี' : 'เพิ่มบัญชีใหม่'}
            </h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">ชื่อบัญชี</label>
            <input
              name="name"
              type="text"
              className="form-input"
              placeholder="เช่น กรุงเทพ, กรุงไทย, เงินสด"
              defaultValue={account?.name}
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">ประเภท</label>
              <select name="type" className="form-select" defaultValue={account?.type ?? 'bank'} required>
                {TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ยอดเปิดบัญชี (บาท)</label>
              <input
                name="opening_balance"
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                defaultValue={account?.opening_balance ?? 0}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">สกุลเงิน</label>
              <select name="currency" className="form-select" defaultValue={account?.currency ?? 'THB'}>
                {supportedCurrencies().map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ไอคอน (Lucide name)</label>
              <input
                name="icon"
                type="text"
                className="form-input"
                placeholder="Wallet"
                defaultValue={account?.icon ?? 'Wallet'}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">สี</label>
            <input
              name="color"
              type="color"
              className="form-input form-input-color"
              defaultValue={account?.color ?? '#bc13fe'}
            />
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : account ? 'บันทึก' : 'สร้างบัญชี'}
          </button>
        </form>
      </div>
    </div>
  )
}
