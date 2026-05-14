import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import {
  ValidationError,
  parsePositiveAmount,
  parseNonNegativeAmount,
  parseId,
  parseString,
  parseDateString,
} from '@/lib/validation'
import type { SavingGoal, DbInsertResult, DbUpdateResult } from '@/types'

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const goals = await query<SavingGoal[]>(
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
    const name = parseString(data.name, 'name', 100, true)
    const targetAmount = parsePositiveAmount(data.target_amount, 'target_amount')
    const currentAmount = data.current_amount === undefined
      ? 0
      : parseNonNegativeAmount(data.current_amount, 'current_amount')
    const targetDate = data.target_date ? parseDateString(data.target_date, 'target_date') : null
    const color = parseString(data.color, 'color', 20, false) || '#bc13fe'

    if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
      throw new ValidationError('color must be a hex code like #bc13fe')
    }

    const result = await query<DbInsertResult>(
      `INSERT INTO saving_goals (user_id, name, target_amount, current_amount, target_date, color)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [session.userId, name, targetAmount, currentAmount, targetDate, color]
    )

    return NextResponse.json({ success: true, id: result.insertId })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error creating goal:', error)
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data = await request.json()
    const id = parseId(data.id, 'id')
    const currentAmount = parseNonNegativeAmount(data.current_amount, 'current_amount')

    const result = await query<DbUpdateResult>(
      'UPDATE saving_goals SET current_amount = ? WHERE id = ? AND user_id = ?',
      [currentAmount, id, session.userId]
    )

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error updating goal:', error)
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
  }
}
