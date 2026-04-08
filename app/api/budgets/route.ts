import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const budgets = await query(
      `SELECT b.*, c.name as category_name, c.color as category_color 
       FROM budgets b 
       JOIN categories c ON b.category_id = c.id 
       WHERE b.user_id = ?`,
      [session.userId]
    )
    return NextResponse.json(budgets)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { category_id, limit_amount } = await request.json()

    if (!category_id || !limit_amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const sql = `
      INSERT INTO budgets (user_id, category_id, limit_amount)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE limit_amount = VALUES(limit_amount)
    `
    await query(sql, [session.userId, category_id, limit_amount])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error saving budget:', error)
    return NextResponse.json({ error: 'Failed to save budget' }, { status: 500 })
  }
}
