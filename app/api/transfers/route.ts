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
import { randomUUID } from 'crypto'

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const fromAccountId = parseId(body.from_account_id, 'from_account_id')
    const toAccountId = parseId(body.to_account_id, 'to_account_id')
    const amount = parsePositiveAmount(body.amount)
    const transactionDate = parseDateString(body.transaction_date, 'transaction_date')
    const description = parseString(body.description, 'description', 255, false)

    if (fromAccountId === toAccountId) {
      throw new ValidationError('from_account_id and to_account_id must differ')
    }

    await assertAccountOwnership(fromAccountId, session.userId)
    await assertAccountOwnership(toAccountId, session.userId)

    const groupId = randomUUID()
    const note = description || 'Transfer'

    await query(
      `INSERT INTO transactions
         (user_id, category_id, account_id, type, amount, description, transaction_date, transfer_group_id)
       VALUES
         (?, NULL, ?, 'expense', ?, ?, ?, ?),
         (?, NULL, ?, 'income',  ?, ?, ?, ?)`,
      [
        session.userId, fromAccountId, amount, note, transactionDate, groupId,
        session.userId, toAccountId,   amount, note, transactionDate, groupId,
      ]
    )

    return NextResponse.json({ success: true, transfer_group_id: groupId })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error creating transfer:', error)
    return NextResponse.json({ error: 'Failed to create transfer' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const groupId = searchParams.get('group_id')
    if (!groupId || !/^[0-9a-fA-F-]{36}$/.test(groupId)) {
      throw new ValidationError('group_id is required')
    }

    const result = await query<{ affectedRows: number }>(
      'DELETE FROM transactions WHERE transfer_group_id = ? AND user_id = ?',
      [groupId, session.userId]
    )

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Transfer not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, deleted: result.affectedRows })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error deleting transfer:', error)
    return NextResponse.json({ error: 'Failed to delete transfer' }, { status: 500 })
  }
}
