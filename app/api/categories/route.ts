import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parseTransactionType } from '@/lib/validation'
import type { Category } from '@/types'

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const typeParam = searchParams.get('type')

    let sql = 'SELECT * FROM categories WHERE user_id = ?'
    const params: unknown[] = [session.userId]

    if (typeParam) {
      const type = parseTransactionType(typeParam)
      sql += ' AND type = ?'
      params.push(type)
    }

    sql += ' ORDER BY name ASC'

    const categories = await query<Category[]>(sql, params)
    return NextResponse.json(categories)
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error fetching categories:', error)
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}
