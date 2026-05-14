import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import {
  ValidationError,
  parsePositiveAmount,
  parseId,
  parseFrequency,
  parseDateString,
  parseString,
  assertCategoryOwnership,
} from '@/lib/validation'
import { processDueRecurringForUser } from '@/lib/recurring'
import type { RecurringTransaction } from '@/types'

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const items = await query<RecurringTransaction[]>(
      `SELECT r.*, c.name as category_name, c.icon as category_icon
       FROM recurring_transactions r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ?`,
      [session.userId]
    )
    return NextResponse.json(items)
  } catch (error) {
    console.error('Error fetching recurring items:', error)
    return NextResponse.json({ error: 'Failed to fetch recurring items' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const text = await request.text()
    if (!text) {
      const processed = await processDueRecurringForUser(session.userId)
      return NextResponse.json({ success: true, processed })
    }

    const data = JSON.parse(text)
    const categoryId = parseId(data.category_id, 'category_id')
    const amount = parsePositiveAmount(data.amount)
    const frequency = parseFrequency(data.frequency || 'monthly')
    const nextDate = parseDateString(data.next_date, 'next_date')
    const description = parseString(data.description, 'description', 255, false)

    await assertCategoryOwnership(categoryId, session.userId)

    await query(
      `INSERT INTO recurring_transactions (user_id, category_id, amount, description, frequency, next_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [session.userId, categoryId, amount, description, frequency, nextDate]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error in recurring API:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

