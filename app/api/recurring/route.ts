import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const items = await query(
      `SELECT r.*, c.name as category_name, c.icon as category_icon 
       FROM recurring_transactions r 
       JOIN categories c ON r.category_id = c.id 
       WHERE r.user_id = ?`,
      [session.userId]
    )
    return NextResponse.json(items)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch recurring items' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const text = await request.text()
    if (!text) {
      // If no body, this might be the trigger to process due items
      return await processDueItems(session.userId)
    }

    const data = JSON.parse(text)
    const { category_id, amount, description, frequency, next_date } = data

    if (!category_id || !amount || !next_date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const sql = `
      INSERT INTO recurring_transactions (user_id, category_id, amount, description, frequency, next_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    await query(sql, [session.userId, category_id, amount, description, frequency || 'monthly', next_date])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in recurring API:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

async function processDueItems(userId: number) {
  const today = new Date().toISOString().split('T')[0]
  const dueItems = await query<any[]>(
    `SELECT * FROM recurring_transactions 
     WHERE user_id = ? AND is_active = TRUE AND next_date <= ?`,
    [userId, today]
  )

  let createdCount = 0
  for (const item of dueItems) {
    await query(
      `INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [item.user_id, item.category_id, 'expense', item.amount, item.description, item.next_date]
    )

    const nextDate = new Date(item.next_date)
    if (item.frequency === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1)
    else if (item.frequency === 'weekly') nextDate.setDate(nextDate.getDate() + 7)
    else if (item.frequency === 'daily') nextDate.setDate(nextDate.getDate() + 1)
    else if (item.frequency === 'yearly') nextDate.setFullYear(nextDate.getFullYear() + 1)

    await query(
      `UPDATE recurring_transactions SET next_date = ?, last_processed = ? WHERE id = ?`,
      [nextDate.toISOString().split('T')[0], item.next_date, item.id]
    )
    createdCount++
  }

  return NextResponse.json({ success: true, processed: createdCount })
}
