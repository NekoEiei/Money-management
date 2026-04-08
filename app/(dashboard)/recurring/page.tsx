'use client'

import { useState, useEffect } from 'react'
import { Plus, Repeat, Trash2, Calendar, DollarSign, Clock } from 'lucide-react'
import RecurringModal from '@/components/RecurringModal'
import LucideIcon from '@/components/LucideIcon'

export default function RecurringPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/recurring')
      const data = await res.json()
      if (!data.error) setItems(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const deleteItem = async (id: number) => {
    if (!confirm('ยืนยันการลบรายการประจำนี้?')) return
    await fetch(`/api/recurring/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  return (
    <div className="page-container">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">Recurring Transactions</h1>
          <p className="page-subtitle">จัดการรายการที่ต้องบันทึกซ้ำรายวัน/สัปดาห์/เดือน</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          เพิ่มรายการประจำ
        </button>
      </header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <span className="spinner" style={{ width: '40px', height: '40px' }}></span>
        </div>
      ) : items.length === 0 ? (
        <div className="card empty-state">
           <div className="empty-state-icon"><Repeat size={48} /></div>
           <h3 className="empty-state-title">ยังไม่มีรายการประจำ</h3>
           <p className="empty-state-desc">เพิ่มรายการ เช่น ค่าสมาชิก Netflix, Spotify หรือค่าเช่าบ้าน</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {items.map(item => (
            <div key={item.id} className="card" style={{ position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <div className="badge badge-expense" style={{ padding: '8px' }}>
                      <LucideIcon name={item.category_icon} size={18} />
                   </div>
                   <div>
                      <div style={{ fontWeight: 600 }}>{item.description || item.category_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{item.category_name}</div>
                   </div>
                </div>
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={() => deleteItem(item.id)}
                  style={{ opacity: 0.5 }}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                   <DollarSign size={14} style={{ color: 'var(--color-accent)' }} />
                   <span>{new Intl.NumberFormat('th-TH').format(item.amount)} ฿</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                   <Clock size={14} style={{ color: 'var(--color-neon-purple-light)' }} />
                   <span style={{ textTransform: 'capitalize' }}>{item.frequency}</span>
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-dim)', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                   <Calendar size={14} />
                   <span>กำหนดจ่ายถัดไป: {new Date(item.next_date).toLocaleDateString('th-TH')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <RecurringModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchItems} 
      />
    </div>
  )
}
