'use client'

import { useState, useEffect } from 'react'
import TransactionForm from '@/components/TransactionForm'
import TransactionTable from '@/components/TransactionTable'
import { Search, Filter, SlidersHorizontal, Plus, X } from 'lucide-react'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')

  const fetchTransactions = () => {
    setLoading(true)
    let url = '/api/transactions?'
    if (typeFilter) url += `type=${typeFilter}&`
    if (monthFilter) url += `month=${monthFilter}&`
    if (searchQuery) url += `q=${encodeURIComponent(searchQuery)}&`
    if (minAmount) url += `min=${minAmount}&`
    if (maxAmount) url += `max=${maxAmount}`

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (!data.error) setTransactions(data.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions()
    }, 300) // Debounce search
    return () => clearTimeout(timer)
  }, [typeFilter, monthFilter, searchQuery, minAmount, maxAmount])

  const clearFilters = () => {
    setTypeFilter('')
    setMonthFilter('')
    setSearchQuery('')
    setMinAmount('')
    setMaxAmount('')
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Transactions</h1>
        <p className="page-subtitle">บันทึกและจัดการรายรับ - รายจ่าย</p>
      </header>

      <div className="form-grid" style={{ marginBottom: '2rem' }}>
        <div style={{ gridColumn: '1 / -1', maxWidth: '600px' }}>
          <TransactionForm onSuccess={fetchTransactions} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="ค้นหารายการ..." 
              style={{ paddingLeft: '2.5rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select 
            className="form-select" 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">ทุกประเภท</option>
            <option value="income">รายรับ</option>
            <option value="expense">รายจ่าย</option>
          </select>
          
          <input 
            type="month" 
            className="form-input" 
            value={monthFilter} 
            onChange={(e) => setMonthFilter(e.target.value)}
          />

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
             <SlidersHorizontal size={16} style={{ color: 'var(--color-text-dim)' }} />
             <input 
                type="number" 
                className="form-input" 
                placeholder="Min ฿" 
                style={{ width: '100px' }}
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
             />
             <span style={{ color: 'var(--color-text-dim)' }}>-</span>
             <input 
                type="number" 
                className="form-input" 
                placeholder="Max ฿" 
                style={{ width: '100px' }}
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
             />
          </div>

          {(typeFilter || monthFilter || searchQuery || minAmount || maxAmount) && (
            <button 
              className="btn btn-danger btn-sm" 
              onClick={clearFilters}
              style={{ padding: '0.6rem' }}
              title="ล้างฟิลเตอร์"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <TransactionTable transactions={transactions} loading={loading} />
    </div>
  )
}
