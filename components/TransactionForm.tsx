'use client'

import { useState, useEffect } from 'react'
import type { Category, AccountWithBalance } from '@/types'

interface TransactionFormProps {
  onSuccess: () => void
}

export default function TransactionForm({ onSuccess }: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [categories, setCategories] = useState<Category[]>([])
  const [accounts, setAccounts] = useState<AccountWithBalance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/categories?type=${type}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) setCategories(data)
      })
  }, [type])

  useEffect(() => {
    fetch('/api/accounts')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAccounts(data.filter((a: AccountWithBalance) => !a.is_archived))
        }
      })
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      type,
      amount: Number(formData.get('amount')),
      category_id: Number(formData.get('category_id')),
      account_id: Number(formData.get('account_id')) || null,
      transaction_date: formData.get('transaction_date'),
      description: formData.get('description'),
    }

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const result = await res.json()
        setError(result.error || 'Failed to add transaction')
        return
      }

      const { id: txId } = await res.json()
      const fileInput = formData.get('attachment') as File | null
      if (txId && fileInput && fileInput.size > 0) {
        const uploadForm = new FormData()
        uploadForm.append('file', fileInput)
        await fetch(`/api/transactions/${txId}/attachments`, {
          method: 'POST',
          body: uploadForm,
        })
      }

      ;(e.target as HTMLFormElement).reset()
      onSuccess()
    } catch {
      setError('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2 className="chart-card-title">เพิ่มรายการใหม่</h2>

      {error && <div className="login-error form-error-spacing">{error}</div>}

      <div className="type-toggle type-toggle-spacing">
        <button
          type="button"
          className={`type-btn income ${type === 'income' ? 'active' : ''}`}
          onClick={() => setType('income')}
        >
          รายรับ
        </button>
        <button
          type="button"
          className={`type-btn expense ${type === 'expense' ? 'active' : ''}`}
          onClick={() => setType('expense')}
        >
          รายจ่าย
        </button>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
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
          <label className="form-label">บัญชี</label>
          <select name="account_id" className="form-select" required>
            <option value="">-- เลือกบัญชี --</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">จำนวนเงิน ฿</label>
          <input
            type="number"
            name="amount"
            className="form-input"
            min="0.01"
            step="0.01"
            required
            placeholder="0.00"
          />
        </div>

        <div className="form-group">
          <label className="form-label">วันที่</label>
          <input
            type="date"
            name="transaction_date"
            className="form-input"
            required
            defaultValue={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div className="form-group full">
          <label className="form-label">รายละเอียด (ตัวเลือก)</label>
          <input
            type="text"
            name="description"
            className="form-input"
            placeholder="รายละเอียดเพิ่มเติม..."
          />
        </div>

        <div className="form-group full">
          <label className="form-label">แนบใบเสร็จ (ตัวเลือก, สูงสุด 10MB)</label>
          <input
            type="file"
            name="attachment"
            accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
            className="form-input form-input-file"
          />
        </div>

        <div className="form-group full form-submit-row">
          <button
            type="submit"
            className="btn btn-primary form-submit-btn"
            disabled={loading}
          >
            {loading ? <span className="spinner"></span> : 'บันทึกรายการ'}
          </button>
        </div>
      </form>
    </div>
  )
}
