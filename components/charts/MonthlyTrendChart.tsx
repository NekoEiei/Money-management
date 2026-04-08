'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface TrendData {
  month: string
  income: number
  expense: number
}

interface MonthlyTrendChartProps {
  data: TrendData[]
}

const formatMonth = (monthStr: string) => {
  const [year, month] = monthStr.split('-')
  const date = new Date(parseInt(year), parseInt(month) - 1)
  return date.toLocaleDateString('th-TH', { month: 'short', year: '2-digit' })
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--color-bg-glass)',
        border: '1px solid var(--color-border)',
        padding: '0.75rem',
        borderRadius: '8px',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
      }}>
        <div style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem', marginBottom: '8px', fontWeight: 600 }}>
          {formatMonth(label)}
        </div>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '4px' }}>
            <span style={{ color: entry.color, fontSize: '0.8rem' }}>
              {entry.name === 'income' ? 'รายรับ' : 'รายจ่าย'}
            </span>
            <span style={{ color: 'var(--color-text-main)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
              {new Intl.NumberFormat('th-TH').format(entry.value)}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!data || data.length === 0) {
    return (
      <div className="card" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-dim)' }}>
        ไม่มีข้อมูลแนวโน้ม
      </div>
    )
  }

  if (!isMounted) {
    return (
      <div className="card" style={{ height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="spinner"></span>
      </div>
    )
  }

  // Format month label for X-Axis
  const formattedData = data.map(item => ({
    ...item,
    displayMonth: formatMonth(item.month)
  }))

  return (
    <div className="card" style={{ height: '350px' }}>
      <h2 className="chart-card-title">แนวโน้มรายรับ - รายจ่าย</h2>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={formattedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis 
            dataKey="displayMonth" 
            stroke="var(--color-text-dim)" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            dy={10}
          />
          <YAxis 
            stroke="var(--color-text-dim)" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--color-bg-surface-2)', opacity: 0.5 }} />
          <Legend 
            verticalAlign="top" 
            height={36}
            formatter={(value) => <span style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>{value === 'income' ? 'รายรับ' : 'รายจ่าย'}</span>}
          />
          <Bar dataKey="income" name="income" fill="var(--color-income)" radius={[4, 4, 0, 0]} maxBarSize={40} />
          <Bar dataKey="expense" name="expense" fill="var(--color-expense)" radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
