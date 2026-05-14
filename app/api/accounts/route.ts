import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import {
  ValidationError,
  parseId,
  parseString,
  parseAccountType,
  parseHexColor,
  parseNonNegativeAmount,
  parseCurrency,
} from '@/lib/validation'
import type { Account, AccountWithBalance, DbInsertResult, DbUpdateResult } from '@/types'

interface AccountAggregateRow {
  id: number
  user_id: number
  name: string
  type: Account['type']
  icon: string
  color: string
  opening_balance: string | number
  is_archived: 0 | 1 | boolean
  currency: string
  created_at: string
  income_total: string | number | null
  expense_total: string | number | null
  transfer_in: string | number | null
  transfer_out: string | number | null
}

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const rows = await query<AccountAggregateRow[]>(
      `SELECT
         a.*,
         COALESCE(SUM(CASE WHEN t.type = 'income'  AND t.transfer_group_id IS NULL THEN t.amount END), 0) AS income_total,
         COALESCE(SUM(CASE WHEN t.type = 'expense' AND t.transfer_group_id IS NULL THEN t.amount END), 0) AS expense_total,
         COALESCE(SUM(CASE WHEN t.type = 'income'  AND t.transfer_group_id IS NOT NULL THEN t.amount END), 0) AS transfer_in,
         COALESCE(SUM(CASE WHEN t.type = 'expense' AND t.transfer_group_id IS NOT NULL THEN t.amount END), 0) AS transfer_out
       FROM accounts a
       LEFT JOIN transactions t ON t.account_id = a.id AND t.user_id = a.user_id
       WHERE a.user_id = ?
       GROUP BY a.id
       ORDER BY a.is_archived ASC, a.id ASC`,
      [session.userId]
    )

    const accounts: AccountWithBalance[] = rows.map(r => {
      const opening = Number(r.opening_balance)
      const income = Number(r.income_total)
      const expense = Number(r.expense_total)
      const tIn = Number(r.transfer_in)
      const tOut = Number(r.transfer_out)
      return {
        id: r.id,
        user_id: r.user_id,
        name: r.name,
        type: r.type,
        icon: r.icon,
        color: r.color,
        opening_balance: opening,
        is_archived: Boolean(r.is_archived),
        currency: r.currency || 'THB',
        created_at: r.created_at,
        income_total: income,
        expense_total: expense,
        transfer_in: tIn,
        transfer_out: tOut,
        balance: opening + income - expense + tIn - tOut,
      }
    })

    return NextResponse.json(accounts)
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const name = parseString(body.name, 'name', 100, true)
    const type = parseAccountType(body.type ?? 'bank')
    const icon = parseString(body.icon, 'icon', 50, false) || 'Wallet'
    const color = parseHexColor(body.color)
    const openingBalance = body.opening_balance === undefined
      ? 0
      : parseNonNegativeAmount(body.opening_balance, 'opening_balance')
    const currency = body.currency === undefined ? 'THB' : parseCurrency(body.currency)

    const result = await query<DbInsertResult>(
      `INSERT INTO accounts (user_id, name, type, icon, color, opening_balance, currency)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [session.userId, name, type, icon, color, openingBalance, currency]
    )

    return NextResponse.json({ success: true, id: result.insertId })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error creating account:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const id = parseId(body.id, 'id')
    const fields: string[] = []
    const params: unknown[] = []

    if (body.name !== undefined) {
      fields.push('name = ?')
      params.push(parseString(body.name, 'name', 100, true))
    }
    if (body.type !== undefined) {
      fields.push('type = ?')
      params.push(parseAccountType(body.type))
    }
    if (body.icon !== undefined) {
      fields.push('icon = ?')
      params.push(parseString(body.icon, 'icon', 50, true))
    }
    if (body.color !== undefined) {
      fields.push('color = ?')
      params.push(parseHexColor(body.color))
    }
    if (body.opening_balance !== undefined) {
      fields.push('opening_balance = ?')
      params.push(parseNonNegativeAmount(body.opening_balance, 'opening_balance'))
    }
    if (body.is_archived !== undefined) {
      fields.push('is_archived = ?')
      params.push(Boolean(body.is_archived))
    }
    if (body.currency !== undefined) {
      fields.push('currency = ?')
      params.push(parseCurrency(body.currency))
    }

    if (fields.length === 0) {
      throw new ValidationError('no updatable fields provided')
    }

    params.push(id, session.userId)
    const result = await query<DbUpdateResult>(
      `UPDATE accounts SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    )

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error updating account:', error)
    return NextResponse.json({ error: 'Failed to update account' }, { status: 500 })
  }
}
