import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parseCurrency, parseString } from '@/lib/validation'

interface UserRow {
  id: number
  name: string
  email: string
  default_currency: string
}

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const rows = await query<UserRow[]>(
      'SELECT id, name, email, default_currency FROM users WHERE id = ?',
      [session.userId]
    )
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json(rows[0])
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const fields: string[] = []
    const params: unknown[] = []

    if (body.name !== undefined) {
      fields.push('name = ?')
      params.push(parseString(body.name, 'name', 100, true))
    }
    if (body.default_currency !== undefined) {
      fields.push('default_currency = ?')
      params.push(parseCurrency(body.default_currency))
    }

    if (fields.length === 0) {
      throw new ValidationError('no updatable fields provided')
    }

    params.push(session.userId)
    await query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      params
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
