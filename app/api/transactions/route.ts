import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const type = searchParams.get('type')
    const month = searchParams.get('month') // YYYY-MM
    const q = searchParams.get('q') // search query
    const min = searchParams.get('min')
    const max = searchParams.get('max')

    let sql = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color 
      FROM transactions t 
      LEFT JOIN categories c ON t.category_id = c.id 
      WHERE t.user_id = ?
    `
    const params: any[] = [session.userId]

    if (type) {
      sql += ' AND t.type = ?'
      params.push(type)
    }
    
    if (month) {
      sql += ' AND DATE_FORMAT(t.transaction_date, "%Y-%m") = ?'
      params.push(month)
    }

    if (q) {
      sql += ' AND (t.description LIKE ? OR c.name LIKE ?)'
      params.push(`%${q}%`, `%${q}%`)
    }

    if (min) {
      sql += ' AND t.amount >= ?'
      params.push(Number(min))
    }

    if (max) {
      sql += ' AND t.amount <= ?'
      params.push(Number(max))
    }

    sql += ' ORDER BY t.transaction_date DESC, t.id DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const transactions = await query(sql, params)
    
    // Get total count for pagination
    let countSql = 'SELECT COUNT(*) as total FROM transactions WHERE user_id = ?'
    const countParams: any[] = [session.userId]
    if (type) {
      countSql += ' AND type = ?'
      countParams.push(type)
    }
    if (month) {
      countSql += ' AND DATE_FORMAT(transaction_date, "%Y-%m") = ?'
      countParams.push(month)
    }
    
    const countResult = await query<any[]>(countSql, countParams)
    const total = countResult[0].total

    return NextResponse.json({ data: transactions, total })
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const data = await request.json()
    const { category_id, type, amount, description, transaction_date } = data

    if (!type || !amount || !transaction_date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const sql = `
      INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date) 
      VALUES (?, ?, ?, ?, ?, ?)
    `
    const result = await query<any>(sql, [
      session.userId,
      category_id || null,
      type,
      amount,
      description || '',
      transaction_date
    ])

    return NextResponse.json({ success: true, id: result.insertId })
  } catch (error) {
    console.error('Error creating transaction:', error)
    return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 })
  }
}
