'use client'

import { AlertCircle, CheckCircle2 } from 'lucide-react'

interface Budget {
  category_name: string
  category_color: string
  budget_limit: number
  actual_spent: number
  percent: number
}

export default function BudgetIndicator({ category_name, category_color, budget_limit, actual_spent, percent }: Budget) {
  const isOver = actual_spent > budget_limit
  const isWarning = percent > 80 && !isOver

  const formattedLimit = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 }).format(budget_limit)
  const formattedSpent = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 }).format(actual_spent)

  return (
    <div className="card" style={{ 
      marginBottom: '0.75rem', 
      padding: '1rem',
      borderColor: isOver ? 'var(--color-expense)' : isWarning ? '#f59e0b' : 'var(--color-border)',
      boxShadow: isOver ? '0 0 15px rgba(239, 68, 68, 0.2)' : 'none'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: category_color }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{category_name}</span>
        </div>
        {isOver ? (
          <AlertCircle size={14} style={{ color: 'var(--color-expense)' }} />
        ) : percent > 80 ? (
          <AlertCircle size={14} style={{ color: '#f59e0b' }} />
        ) : (
          <CheckCircle2 size={14} style={{ color: 'var(--color-income)' }} />
        )}
      </div>

      <div style={{ height: '6px', background: 'var(--color-bg-surface-2)', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.5rem' }}>
        <div style={{ 
          height: '100%', 
          width: `${Math.min(percent, 100)}%`, 
          background: isOver ? 'var(--color-expense)' : isWarning ? '#f59e0b' : 'var(--color-neon-purple)',
          transition: 'width 0.5s ease-out'
        }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--color-text-dim)' }}>
        <span>{formattedSpent} / {formattedLimit} ฿</span>
        <span style={{ color: isOver ? 'var(--color-expense)' : 'inherit' }}>
          {isOver ? `เกินมา ${new Intl.NumberFormat('th-TH').format(actual_spent - budget_limit)} ฿` : `${Math.round(percent)}%`}
        </span>
      </div>
    </div>
  )
}
