import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import {
  ValidationError,
  parsePositiveAmount,
  parseId,
  assertCategoryOwnership,
} from '@/lib/validation'
import type { Budget } from '@/types'

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const budgets = await query<Budget[]>(
      `SELECT b.*, c.name as category_name, c.color as category_color
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = ?`,
      [session.userId]
    )
    return NextResponse.json(budgets)
  } catch (error) {
    console.error('Error fetching budgets:', error)
    return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const categoryId = parseId(body.category_id, 'category_id')
    const limitAmount = parsePositiveAmount(body.limit_amount, 'limit_amount')

    await assertCategoryOwnership(categoryId, session.userId, 'expense')

    await query(
      `INSERT INTO budgets (user_id, category_id, limit_amount)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE limit_amount = VALUES(limit_amount)`,
      [session.userId, categoryId, limitAmount]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error saving budget:', error)
    return NextResponse.json({ error: 'Failed to save budget' }, { status: 500 })
  }
}
