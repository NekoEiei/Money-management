'use client'

import LucideIcon from './LucideIcon'
import { formatCurrency } from '@/lib/format'
import type { AccountWithBalance } from '@/types'

interface Props extends AccountWithBalance {
  onClick?: () => void
}

const TYPE_LABEL: Record<AccountWithBalance['type'], string> = {
  cash: 'เงินสด',
  bank: 'ธนาคาร',
  credit: 'บัตรเครดิต',
  ewallet: 'E-Wallet',
  investment: 'ลงทุน',
  other: 'อื่นๆ',
}

export default function AccountCard(props: Props) {
  const { name, type, icon, color, balance, currency, onClick } = props
  const formatted = formatCurrency(balance, currency || 'THB')
  const isNegative = balance < 0

  return (
    <button
      type="button"
      className="account-card"
      onClick={onClick}
      style={{ '--account-color': color } as React.CSSProperties}
    >
      <div className="account-card-head">
        <div className="account-card-icon">
          <LucideIcon name={icon || 'Wallet'} size={18} />
        </div>
        <div className="account-card-meta">
          <div className="account-card-name">{name}</div>
          <div className="account-card-type">{TYPE_LABEL[type]}</div>
        </div>
      </div>
      <div className={`account-card-balance ${isNegative ? 'is-negative' : ''}`}>
        {formatted}
      </div>
    </button>
  )
}
