import { query } from './db'

interface DueItem {
  id: number
  user_id: number
  category_id: number
  amount: string | number
  description: string | null
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  next_date: string
  last_processed: string | null
}

function toDateOnly(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function advance(dateStr: string, frequency: DueItem['frequency']): string {
  const d = new Date(`${dateStr}T00:00:00Z`)
  if (frequency === 'daily') d.setUTCDate(d.getUTCDate() + 1)
  else if (frequency === 'weekly') d.setUTCDate(d.getUTCDate() + 7)
  else if (frequency === 'monthly') d.setUTCMonth(d.getUTCMonth() + 1)
  else if (frequency === 'yearly') d.setUTCFullYear(d.getUTCFullYear() + 1)
  return d.toISOString().slice(0, 10)
}

export async function processDueRecurringForUser(userId: number): Promise<number> {
  const today = toDateOnly(new Date())
  const dueItems = await query<DueItem[]>(
    `SELECT id, user_id, category_id, amount, description, frequency, next_date, last_processed
     FROM recurring_transactions
     WHERE user_id = ? AND is_active = TRUE AND next_date <= ?`,
    [userId, today]
  )

  let processed = 0
  for (const item of dueItems) {
    let cursor = item.next_date
    let safetyCounter = 0
    while (cursor <= today && safetyCounter < 120) {
      const newNext = advance(cursor, item.frequency)
      const claim = await query<{ affectedRows: number }>(
        `UPDATE recurring_transactions
         SET next_date = ?, last_processed = ?
         WHERE id = ? AND user_id = ?
           AND next_date = ?
           AND (last_processed IS NULL OR last_processed < next_date)`,
        [newNext, cursor, item.id, userId, cursor]
      )
      if (!claim.affectedRows) break
      await query(
        `INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date)
         VALUES (?, ?, 'expense', ?, ?, ?)`,
        [userId, item.category_id, item.amount, item.description, cursor]
      )
      processed++
      cursor = newNext
      safetyCounter++
    }
  }
  return processed
}
