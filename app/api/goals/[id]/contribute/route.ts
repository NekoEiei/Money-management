import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import {
  ValidationError,
  parseId,
  parsePositiveAmount,
  parseDateString,
  parseString,
  assertAccountOwnership,
} from '@/lib/validation'
import type { DbInsertResult } from '@/types'

interface GoalRow {
  id: number
  name: string
  current_amount: string | number
  target_amount: string | number
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: rawId } = await params
    const goalId = parseId(rawId, 'goal_id')

    const body = await request.json()
    const amount = parsePositiveAmount(body.amount)
    const accountId = parseId(body.account_id, 'account_id')
    const transactionDate = parseDateString(
      body.transaction_date ?? new Date().toISOString().slice(0, 10),
      'transaction_date'
    )
    const description = parseString(body.description, 'description', 255, false)

    await assertAccountOwnership(accountId, session.userId)

    const goalRows = await query<GoalRow[]>(
      'SELECT id, name, current_amount, target_amount FROM saving_goals WHERE id = ? AND user_id = ?',
      [goalId, session.userId]
    )
    if (goalRows.length === 0) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    }
    const goal = goalRows[0]

    const txResult = await query<DbInsertResult>(
      `INSERT INTO transactions
         (user_id, category_id, account_id, goal_id, type, amount, description, transaction_date)
       VALUES (?, NULL, ?, ?, 'expense', ?, ?, ?)`,
      [session.userId, accountId, goalId, amount, description || `Saving: ${goal.name}`, transactionDate]
    )

    await query(
      'UPDATE saving_goals SET current_amount = current_amount + ? WHERE id = ? AND user_id = ?',
      [amount, goalId, session.userId]
    )

    return NextResponse.json({ success: true, transaction_id: txResult.insertId })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error contributing to goal:', error)
    return NextResponse.json({ error: 'Failed to contribute' }, { status: 500 })
  }
}
