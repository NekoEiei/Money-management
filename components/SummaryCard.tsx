import LucideIcon from './LucideIcon'

interface SummaryCardProps {
  title: string
  amount: number
  type: 'income' | 'expense' | 'balance' | 'total'
  icon?: string
}

export default function SummaryCard({ title, amount, type, icon }: SummaryCardProps) {
  const formattedAmount = new Intl.NumberFormat('th-TH', { 
    style: 'currency', 
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount)

  return (
    <div className={`card summary-card ${type}`}>
      <div className="summary-label">
        <LucideIcon name={icon || 'Wallet'} size={16} />
        {title}
      </div>
      <div className={`summary-amount ${type}`}>
        {formattedAmount}
      </div>
    </div>
  )
}
