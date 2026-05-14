'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import SummaryCard from '@/components/SummaryCard'
import DonutChart from '@/components/charts/DonutChart'
import MonthlyTrendChart from '@/components/charts/MonthlyTrendChart'
import TransactionTable from '@/components/TransactionTable'
import SavingGoalCard from '@/components/SavingGoalCard'
import BudgetIndicator from '@/components/BudgetIndicator'
import GoalModal from '@/components/GoalModal'
import BudgetModal from '@/components/BudgetModal'
import LucideIcon from '@/components/LucideIcon'
import { Plus, Target, WalletCards, Repeat, ArrowRight, Download, CreditCard } from 'lucide-react'
import AccountCard from '@/components/AccountCard'
import NotificationBell from '@/components/NotificationBell'
import type {
  DashboardData,
  RecurringTransaction,
  SavingGoal,
  BudgetWithProgress,
  AccountWithBalance,
} from '@/types'

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false)
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false)

  const fetchDashboardData = () => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then((result: DashboardData | { error: string }) => {
        if (!('error' in result)) {
          setData(result)
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="page-container page-loading">
        <span className="spinner spinner-lg"></span>
      </div>
    )
  }

  if (!data) return <div className="page-container">Error loading dashboard</div>

  return (
    <div className="page-container">
      <header className="page-header page-header-row">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">ภาพรวมการเงินของคุณในเดือนนี้</p>
        </div>
        <div className="page-header-actions">
          <NotificationBell />
          <a
            href={`/api/export?month=${new Date().toISOString().slice(0, 7)}`}
            className="btn btn-ghost"
            download
          >
            <Download size={16} />
            <span>Export CSV</span>
          </a>
        </div>
      </header>

      {data.accounts && data.accounts.length > 0 && (
        <section className="dashboard-accounts">
          <div className="card-section-header">
            <h2 className="chart-card-title card-section-title">
              <CreditCard size={18} />
              บัญชีของคุณ
            </h2>
            <Link href="/accounts" className="btn btn-ghost btn-sm" title="จัดการบัญชี">
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="accounts-grid accounts-grid-compact">
            {data.accounts.map((a: AccountWithBalance) => (
              <AccountCard key={a.id} {...a} />
            ))}
          </div>
        </section>
      )}

      <div className="summary-grid">
        <SummaryCard title="รายรับรวม" amount={data.summary.income} type="income" icon="TrendingUp" />
        <SummaryCard title="รายจ่ายรวม" amount={data.summary.expense} type="expense" icon="TrendingDown" />
        <SummaryCard title="เงินคงเหลือ" amount={data.summary.balance} type="balance" icon="Wallet" />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-col">
          <div className="chart-grid" style={{ marginBottom: 0 }}>
            <DonutChart data={data.expensesByCategory} />
            <MonthlyTrendChart data={data.trend} />
          </div>

          <div className="card card-flush">
            <div className="card-flush-header">
              <h2 className="chart-card-title">ธุรกรรมล่าสุด</h2>
            </div>
            <TransactionTable transactions={data.recent} />
          </div>
        </div>

        <div className="dashboard-col">
          <section className="card">
            <div className="card-section-header">
              <h2 className="chart-card-title card-section-title">
                <Target size={18} />
                Saving Goals
              </h2>
              <button
                className="btn btn-ghost btn-sm"
                title="Add Goal"
                onClick={() => setIsGoalModalOpen(true)}
              >
                <Plus size={16} />
              </button>
            </div>
            {data.goals.length === 0 ? (
              <div className="empty-hint">ยังไม่มีเป้าหมายการออม</div>
            ) : (
              data.goals.map((goal: SavingGoal) => (
                <SavingGoalCard key={goal.id} {...goal} onUpdate={fetchDashboardData} />
              ))
            )}
          </section>

          <section className="card">
            <div className="card-section-header">
              <h2 className="chart-card-title card-section-title">
                <WalletCards size={18} />
                Budgets
              </h2>
              <button
                className="btn btn-ghost btn-sm"
                title="Manage Budgets"
                onClick={() => setIsBudgetModalOpen(true)}
              >
                <Plus size={16} />
              </button>
            </div>
            {data.budgets.length === 0 ? (
              <div className="empty-hint">ยังไม่ได้ตั้งงบประมาณ</div>
            ) : (
              data.budgets.map((budget: BudgetWithProgress) => (
                <BudgetIndicator key={budget.category_id} {...budget} />
              ))
            )}
          </section>

          <section className="card">
            <div className="card-section-header">
              <h2 className="chart-card-title card-section-title">
                <Repeat size={18} />
                Upcoming Payments
              </h2>
              <Link href="/recurring" className="btn btn-ghost btn-sm" title="View All">
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="recurring-list">
              {data.recurring.length === 0 ? (
                <div className="empty-hint">ไม่มีรายการเร็วๆ นี้</div>
              ) : (
                data.recurring.map((item: RecurringTransaction) => (
                  <div key={item.id} className="recurring-item">
                    <div className="badge badge-expense recurring-item-icon">
                      <LucideIcon name={item.category_icon || 'Package'} size={14} />
                    </div>
                    <div className="recurring-item-body">
                      <div className="recurring-item-title">
                        {item.description || item.category_name}
                      </div>
                      <div className="recurring-item-meta">
                        <span>{item.frequency}</span>
                        <span>
                          {new Date(item.next_date).toLocaleDateString('th-TH', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSuccess={fetchDashboardData}
      />
      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSuccess={fetchDashboardData}
      />
    </div>
  )
}
