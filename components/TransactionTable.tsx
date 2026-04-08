import LucideIcon from './LucideIcon'

interface Transaction {
  id: number
  type: 'income' | 'expense'
  amount: number
  description: string
  transaction_date: string
  category_name: string
  category_icon: string
  category_color: string
}

interface TransactionTableProps {
  transactions: Transaction[]
  loading?: boolean
}

export default function TransactionTable({ transactions, loading = false }: TransactionTableProps) {
  if (loading) {
    return (
      <div className="card table-wrapper" style={{ padding: '3rem', textAlign: 'center' }}>
        <span className="spinner" style={{ width: '30px', height: '30px' }}></span>
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className="card table-wrapper">
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">ไม่พบรายการธุรกรรม</div>
          <div className="empty-state-desc">ยังไม่มีการบันทึกรายรับหรือรายจ่ายในช่วงเวลานี้</div>
        </div>
      </div>
    )
  }

  return (
    <div className="card table-wrapper" style={{ padding: 0 }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>วันที่</th>
            <th>หมวดหมู่</th>
            <th>รายละเอียด</th>
            <th style={{ textAlign: 'right' }}>จำนวนเงิน</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t.id}>
              <td>
                <span style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>
                  {new Date(t.transaction_date).toLocaleDateString('th-TH')}
                </span>
              </td>
              <td>
                <span className={`badge badge-${t.type}`} style={{ color: t.category_color, backgroundColor: `${t.category_color}15`, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <LucideIcon name={t.category_icon} size={14} />
                  {t.category_name || 'อื่นๆ'}
                </span>
              </td>
              <td>{t.description || '-'}</td>
              <td style={{ textAlign: 'right' }}>
                <span className={`amount-${t.type}`}>
                  {t.type === 'income' ? '+' : '-'}
                  {new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(t.amount)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
