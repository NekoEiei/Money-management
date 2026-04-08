'use client'

import { useState } from 'react'
import { Target, Edit2, Check, X } from 'lucide-react'

interface SavingGoalProps {
  id: number
  name: string
  target_amount: number
  current_amount: number
  color: string
  onUpdate?: () => void
}

export default function SavingGoalCard({ id, name, target_amount, current_amount, color, onUpdate }: SavingGoalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [newAmount, setNewAmount] = useState(current_amount.toString())
  const [loading, setLoading] = useState(false)

  const progress = Math.min(Math.round((current_amount / target_amount) * 100), 100)
  
  const formattedTarget = new Intl.NumberFormat('th-TH', { 
    style: 'currency', 
    currency: 'THB',
    maximumFractionDigits: 0
  }).format(target_amount)

  const formattedCurrent = new Intl.NumberFormat('th-TH', { 
    style: 'currency', 
    currency: 'THB',
    maximumFractionDigits: 0
  }).format(current_amount)

  const handleUpdate = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/goals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, current_amount: parseFloat(newAmount) })
      })

      if (res.ok) {
        setIsEditing(false)
        if (onUpdate) onUpdate()
      }
    } catch (err) {
      console.error('Failed to update goal:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: '1rem', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Target size={16} style={{ color }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{name}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>{progress}%</span>
          <button 
            className="btn btn-ghost btn-sm" 
            style={{ padding: '2px', border: 'none' }}
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? <X size={14} /> : <Edit2 size={14} />}
          </button>
        </div>
      </div>
      
      <div style={{ 
        height: '8px', 
        background: 'var(--color-bg-surface-2)', 
        borderRadius: '4px', 
        overflow: 'hidden',
        marginBottom: '0.5rem'
      }}>
        <div style={{ 
          height: '100%', 
          width: `${progress}%`, 
          background: color,
          boxShadow: `0 0 10px ${color}80`,
          transition: 'width 1s ease-out'
        }} />
      </div>
      
      {isEditing ? (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <input 
            type="number" 
            className="form-input" 
            style={{ height: '30px', fontSize: '0.8rem', padding: '0 8px' }}
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            disabled={loading}
          />
          <button 
            className="btn btn-primary btn-sm" 
            style={{ height: '30px', padding: '0 8px' }}
            onClick={handleUpdate}
            disabled={loading}
          >
            {loading ? <span className="spinner" style={{ width: '12px', height: '12px' }}></span> : <Check size={14} />}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
          <span style={{ color: 'var(--color-text-dim)' }}>{formattedCurrent}</span>
          <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{formattedTarget}</span>
        </div>
      )}
    </div>
  )
}
