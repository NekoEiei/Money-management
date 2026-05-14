'use client'

import { useState } from 'react'
import { Target, Plus } from 'lucide-react'
import GoalContributeModal from './GoalContributeModal'
import { formatCurrency } from '@/lib/format'

interface SavingGoalProps {
  id: number
  name: string
  target_amount: number
  current_amount: number
  color: string
  currency?: string
  onUpdate?: () => void
}

export default function SavingGoalCard({
  id,
  name,
  target_amount,
  current_amount,
  color,
  currency = 'THB',
  onUpdate,
}: SavingGoalProps) {
  const [contributeOpen, setContributeOpen] = useState(false)
  const progress = target_amount > 0
    ? Math.min(Math.round((current_amount / target_amount) * 100), 100)
    : 0
  const reached = current_amount >= target_amount && target_amount > 0

  return (
    <>
      <div className="goal-card card">
        <div className="goal-card-header">
          <div className="goal-card-title">
            <Target size={16} style={{ color }} />
            <span>{name}</span>
          </div>
          <div className="goal-card-actions">
            <span className="goal-card-progress">{progress}%</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm goal-card-add"
              title="ออมเงิน"
              onClick={() => setContributeOpen(true)}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        <div className="goal-card-bar">
          <div
            className="goal-card-bar-fill"
            style={{
              width: `${progress}%`,
              background: color,
              boxShadow: `0 0 10px ${color}80`,
            }}
          />
        </div>

        <div className="goal-card-amounts">
          <span className={reached ? 'goal-reached' : 'goal-current'}>
            {formatCurrency(current_amount, currency)}
          </span>
          <span className="goal-target">{formatCurrency(target_amount, currency)}</span>
        </div>
      </div>

      <GoalContributeModal
        isOpen={contributeOpen}
        onClose={() => setContributeOpen(false)}
        onSuccess={() => onUpdate?.()}
        goalId={id}
        goalName={name}
      />
    </>
  )
}
