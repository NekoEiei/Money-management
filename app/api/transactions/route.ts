import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import {
  ValidationError,
  parsePositiveAmount,
  parseTransactionType,
  parseDateString,
  parseId,
  parseString,
  assertCategoryOwnership,
  assertAccountOwnership,
} from '@/lib/validation'
import type { Transaction, CountRow, DbInsertResult } from '@/types'

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50'), 1), 200)
    const offset = Math.max(parseInt(searchParams.get('offset') || '0'), 0)
    const typeParam = searchParams.get('type')
    const month = searchParams.get('month')
    const q = searchParams.get('q')
    const min = searchParams.get('min')
    const max = searchParams.get('max')

    const includeTransfers = searchParams.get('include_transfers') === '1'
    const accountIdParam = searchParams.get('account_id')

    let sql = `
      SELECT t.*,
        c.name as category_name, c.icon as category_icon, c.color as category_color,
        a.name as account_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      WHERE t.user_id = ?
    `
    const params: unknown[] = [session.userId]

    if (!includeTransfers) {
      sql += ' AND t.transfer_group_id IS NULL'
    }

    if (accountIdParam) {
      sql += ' AND t.account_id = ?'
      params.push(parseId(accountIdParam, 'account_id'))
    }

    if (typeParam) {
      params.push(parseTransactionType(typeParam))
      sql += ' AND t.type = ?'
    }

    if (month) {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        throw new ValidationError('month must be in YYYY-MM format')
      }
      sql += ' AND DATE_FORMAT(t.transaction_date, "%Y-%m") = ?'
      params.push(month)
    }

    if (q) {
      sql += ' AND (t.description LIKE ? OR c.name LIKE ?)'
      const like = `%${q.slice(0, 100)}%`
      params.push(like, like)
    }

    if (min) {
      const n = Number(min)
      if (Number.isFinite(n)) {
        sql += ' AND t.amount >= ?'
        params.push(n)
      }
    }

    if (max) {
      const n = Number(max)
      if (Number.isFinite(n)) {
        sql += ' AND t.amount <= ?'
        params.push(n)
      }
    }

    sql += ' ORDER BY t.transaction_date DESC, t.id DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const transactions = await query<Transaction[]>(sql, params)

    let countSql = 'SELECT COUNT(*) as total FROM transactions WHERE user_id = ?'
    const countParams: unknown[] = [session.userId]
    if (!includeTransfers) countSql += ' AND transfer_group_id IS NULL'
    if (typeParam) {
      countSql += ' AND type = ?'
      countParams.push(typeParam)
    }
    if (month) {
      countSql += ' AND DATE_FORMAT(transaction_date, "%Y-%m") = ?'
      countParams.push(month)
    }
    if (accountIdParam) {
      countSql += ' AND account_id = ?'
      countParams.push(Number(accountIdParam))
    }

    const countResult = await query<CountRow[]>(countSql, countParams)
    const total = countResult[0]?.total ?? 0

    return NextResponse.json({ data: transactions, total })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error fetching transactions:', error)
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data = await request.json()
    const type = parseTransactionType(data.type)
    const amount = parsePositiveAmount(data.amount)
    const transactionDate = parseDateString(data.transaction_date, 'transaction_date')
    const description = parseString(data.description, 'description', 255, false)

    let categoryId: number | null = null
    if (data.category_id !== undefined && data.category_id !== null && data.category_id !== '') {
      categoryId = parseId(data.category_id, 'category_id')
      await assertCategoryOwnership(categoryId, session.userId, type)
    }

    let accountId: number | null = null
    if (data.account_id !== undefined && data.account_id !== null && data.account_id !== '') {
      accountId = parseId(data.account_id, 'account_id')
      await assertAccountOwnership(accountId, session.userId)
    }

    const result = await query<DbInsertResult>(
      `INSERT INTO transactions (user_id, category_id, account_id, type, amount, description, transaction_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [session.userId, categoryId, accountId, type, amount, description, transactionDate]
    )

    return NextResponse.json({ success: true, id: result.insertId })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error creating transaction:', error)
    return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 })
  }
}
