'use client'

import { useEffect, useState } from 'react'
import { Plus, ArrowLeftRight, Wallet } from 'lucide-react'
import AccountCard from '@/components/AccountCard'
import AccountModal from '@/components/AccountModal'
import TransferModal from '@/components/TransferModal'
import { formatCurrency } from '@/lib/format'
import type { AccountWithBalance } from '@/types'

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<AccountWithBalance[]>([])
  const [loading, setLoading] = useState(true)
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [editing, setEditing] = useState<AccountWithBalance | undefined>(undefined)

  const refresh = () => {
    setLoading(true)
    fetch('/api/accounts')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setAccounts(data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refresh()
  }, [])

  const totalsByCurrency = accounts
    .filter(a => !a.is_archived)
    .reduce<Record<string, number>>((acc, a) => {
      const cur = a.currency || 'THB'
      acc[cur] = (acc[cur] || 0) + a.balance
      return acc
    }, {})
  const totalEntries = Object.entries(totalsByCurrency)

  return (
    <div className="page-container">
      <header className="page-header page-header-row">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-subtitle">จัดการบัญชีและโอนเงินระหว่างกัน</p>
        </div>
        <div className="page-header-actions">
          <button
            className="btn btn-ghost"
            onClick={() => setTransferModalOpen(true)}
            disabled={accounts.filter(a => !a.is_archived).length < 2}
          >
            <ArrowLeftRight size={16} />
            <span>โอนเงิน</span>
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditing(undefined)
              setAccountModalOpen(true)
            }}
          >
            <Plus size={16} />
            <span>เพิ่มบัญชี</span>
          </button>
        </div>
      </header>

      <div className="card total-balance-card">
        <div className="total-balance-label">
          <Wallet size={16} />
          ยอดรวมทุกบัญชี
        </div>
        {totalEntries.length === 0 ? (
          <div className="total-balance-amount">{formatCurrency(0, 'THB')}</div>
        ) : (
          totalEntries.map(([cur, total]) => (
            <div key={cur} className="total-balance-amount">
              {formatCurrency(total, cur)}
            </div>
          ))
        )}
      </div>

      {loading ? (
        <div className="page-loading"><span className="spinner spinner-lg"></span></div>
      ) : accounts.length === 0 ? (
        <div className="card empty-hint">ยังไม่มีบัญชี — กด "เพิ่มบัญชี" เพื่อเริ่มต้น</div>
      ) : (
        <div className="accounts-grid">
          {accounts.filter(a => !a.is_archived).map(a => (
            <AccountCard
              key={a.id}
              {...a}
              onClick={() => {
                setEditing(a)
                setAccountModalOpen(true)
              }}
            />
          ))}
        </div>
      )}

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onSuccess={refresh}
        account={editing}
      />
      <TransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        onSuccess={refresh}
      />
    </div>
  )
}
