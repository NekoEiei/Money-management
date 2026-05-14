import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parseTransactionType } from '@/lib/validation'

interface ExportRow {
  transaction_date: string
  type: 'income' | 'expense'
  amount: string | number
  category_name: string | null
  account_name: string | null
  description: string | null
  transfer_group_id: string | null
}

function csvEscape(value: string | number | null): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const month = searchParams.get('month')
    const typeParam = searchParams.get('type')
    const includeTransfers = searchParams.get('include_transfers') === '1'

    let sql = `
      SELECT t.transaction_date, t.type, t.amount, t.description, t.transfer_group_id,
        c.name AS category_name,
        a.name AS account_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      WHERE t.user_id = ?
    `
    const params: unknown[] = [session.userId]

    if (!includeTransfers) sql += ' AND t.transfer_group_id IS NULL'

    if (typeParam) {
      sql += ' AND t.type = ?'
      params.push(parseTransactionType(typeParam))
    }

    if (month) {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        throw new ValidationError('month must be in YYYY-MM format')
      }
      sql += ' AND DATE_FORMAT(t.transaction_date, "%Y-%m") = ?'
      params.push(month)
    }

    sql += ' ORDER BY t.transaction_date DESC, t.id DESC'

    const rows = await query<ExportRow[]>(sql, params)

    const header = ['Date', 'Type', 'Amount', 'Category', 'Account', 'Description', 'TransferGroup']
    const lines = [header.join(',')]
    for (const r of rows) {
      const date = typeof r.transaction_date === 'string'
        ? r.transaction_date.slice(0, 10)
        : new Date(r.transaction_date).toISOString().slice(0, 10)
      lines.push([
        csvEscape(date),
        csvEscape(r.type),
        csvEscape(Number(r.amount).toFixed(2)),
        csvEscape(r.category_name),
        csvEscape(r.account_name),
        csvEscape(r.description),
        csvEscape(r.transfer_group_id),
      ].join(','))
    }

    const filename = `transactions-${month || 'all'}.csv`
    const body = '﻿' + lines.join('\r\n') + '\r\n'

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error exporting CSV:', error)
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 })
  }
}
