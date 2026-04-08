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
import { Plus, Target, WalletCards, Repeat, ArrowRight } from 'lucide-react'

export default function DashboardPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false)
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false)

  const fetchDashboardData = () => {
    // Process recurring transactions first
    fetch('/api/recurring/process', { method: 'POST' })
      .then(() => {
        // Then fetch dashboard data
        return fetch('/api/dashboard')
      })
      .then(res => res.json())
      .then(result => {
        if (!result.error) {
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
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <span className="spinner" style={{ width: '40px', height: '40px' }}></span>
      </div>
    )
  }

  if (!data) return <div className="page-container">Error loading dashboard</div>

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">ภาพรวมการเงินของคุณในเดือนนี้</p>
      </header>

      <div className="summary-grid">
        <SummaryCard 
          title="รายรับรวม" 
          amount={data.summary.income} 
          type="income" 
          icon="TrendingUp" 
        />
        <SummaryCard 
          title="รายจ่ายรวม" 
          amount={data.summary.expense} 
          type="expense" 
          icon="TrendingDown" 
        />
        <SummaryCard 
          title="เงินคงเหลือ" 
          amount={data.summary.balance} 
          type="balance" 
          icon="Wallet" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="chart-grid" style={{ marginBottom: 0 }}>
            <DonutChart data={data.expensesByCategory} />
            <MonthlyTrendChart data={data.trend} />
          </div>
          
          <div className="card" style={{ padding: '0' }}>
            <div style={{ padding: '1.5rem 1.5rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="chart-card-title">ธุรกรรมล่าสุด</h2>
            </div>
            <TransactionTable transactions={data.recent} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Saving Goals Section */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 className="chart-card-title" style={{ marginBottom: 0 }}>
                <Target size={18} style={{ marginRight: '8px' }} />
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
              <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>
                ยังไม่มีเป้าหมายการออม
              </div>
            ) : (
              data.goals.map((goal: any) => (
                <SavingGoalCard key={goal.id} {...goal} onUpdate={fetchDashboardData} />
              ))
            )}
          </div>

          {/* Budgets Section */}
          <div className="card">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 className="chart-card-title" style={{ marginBottom: 0 }}>
                <WalletCards size={18} style={{ marginRight: '8px' }} />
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
              <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>
                ยังไม่ได้ตั้งงบประมาณ
              </div>
            ) : (
              data.budgets.map((budget: any) => (
                <BudgetIndicator key={budget.category_id} {...budget} />
              ))
            )}
          </div>

          {/* Upcoming Recurring Payments */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 className="chart-card-title" style={{ marginBottom: 0 }}>
                <Repeat size={18} style={{ marginRight: '8px' }} />
                Upcoming Payments
              </h2>
              <Link href="/recurring" className="btn btn-ghost btn-sm" title="View All">
                <ArrowRight size={16} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {data.recurring.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>
                  ไม่มีรายการเร็วๆ นี้
                </div>
              ) : (
                data.recurring.map((item: any) => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'var(--color-neon-purple-dim)' }}>
                    <div className="badge badge-expense" style={{ padding: '6px' }}>
                      <LucideIcon name={item.category_icon} size={14} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.description || item.category_name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{item.frequency}</span>
                        <span>{new Date(item.next_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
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
