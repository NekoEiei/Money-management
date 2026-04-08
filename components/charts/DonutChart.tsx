'use client'

import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface DataItem {
  name: string
  value: number
  color: string
}

interface DonutChartProps {
  data: DataItem[]
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div style={{
        background: 'var(--color-bg-glass)',
        border: '1px solid var(--color-border)',
        padding: '0.75rem',
        borderRadius: '8px',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
      }}>
        <div style={{ color: data.color, fontWeight: 600, fontSize: '0.9rem', marginBottom: '4px' }}>
          {data.name}
        </div>
        <div style={{ color: 'var(--color-text-main)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
          {new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(data.value)}
        </div>
      </div>
    )
  }
  return null
}

export default function DonutChart({ data }: DonutChartProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!data || data.length === 0) {
    return (
      <div className="card" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-dim)' }}>
        ไม่มีข้อมูลรายจ่าย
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

  return (
    <div className="card" style={{ height: '350px' }}>
      <h2 className="chart-card-title">สัดส่วนรายจ่ายตามหมวดหมู่</h2>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || 'var(--color-neon-purple)'} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            formatter={(value) => <span style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
