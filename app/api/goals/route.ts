import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const goals = await query(
      'SELECT * FROM saving_goals WHERE user_id = ? ORDER BY target_date ASC',
      [session.userId]
    )
    return NextResponse.json(goals)
  } catch (error) {
    console.error('Error fetching goals:', error)
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data = await request.json()
    const { name, target_amount, current_amount, target_date, color } = data

    if (!name || !target_amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const sql = `
      INSERT INTO saving_goals (user_id, name, target_amount, current_amount, target_date, color)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    const result = await query<any>(sql, [
      session.userId,
      name,
      target_amount,
      current_amount || 0,
      target_date || null,
      color || '#bc13fe'
    ])

    return NextResponse.json({ success: true, id: result.insertId })
  } catch (error) {
    console.error('Error creating goal:', error)
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data = await request.json()
    const { id, current_amount } = data

    if (!id) return NextResponse.json({ error: 'Missing goal ID' }, { status: 400 })

    await query(
      'UPDATE saving_goals SET current_amount = ? WHERE id = ? AND user_id = ?',
      [current_amount, id, session.userId]
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating goal:', error)
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
  }
}
