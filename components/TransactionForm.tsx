'use client'

import { useState, useEffect } from 'react'

interface Category {
  id: number
  name: string
  type: string
  icon: string
}

interface TransactionFormProps {
  onSuccess: () => void;
}

export default function TransactionForm({ onSuccess }: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/categories?type=${type}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) setCategories(data)
      })
  }, [type])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      type,
      amount: Number(formData.get('amount')),
      category_id: Number(formData.get('category_id')),
      transaction_date: formData.get('transaction_date'),
      description: formData.get('description')
    }

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (res.ok) {
        (e.target as HTMLFormElement).reset()
        onSuccess()
      } else {
        const result = await res.json()
        setError(result.error || 'Failed to add transaction')
      }
    } catch (err) {
      setError('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2 className="chart-card-title">เพิ่มรายการใหม่</h2>
      
      {error && <div className="login-error" style={{marginBottom: '1rem'}}>{error}</div>}

      <div className="type-toggle" style={{marginBottom: '1.5rem'}}>
        <button 
          className={`type-btn income ${type === 'income' ? 'active' : ''}`}
          onClick={() => setType('income')}
        >
          รายรับ
        </button>
        <button 
          className={`type-btn expense ${type === 'expense' ? 'active' : ''}`}
          onClick={() => setType('expense')}
        >
          รายจ่าย
        </button>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="form-group full">
          <label className="form-label">ประเภทรายการ</label>
          <select name="category_id" className="form-select" required>
            <option value="">-- เลือกประเภท --</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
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

        <div className="form-group full" style={{marginTop: '0.5rem'}}>
          <button type="submit" className="btn btn-primary" style={{width: '100%', justifyContent: 'center'}} disabled={loading}>
            {loading ? <span className="spinner"></span> : 'บันทึกรายการ'}
          </button>
        </div>
      </form>
    </div>
  )
}
