import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parseId } from '@/lib/validation'
import type { DbUpdateResult } from '@/types'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: rawId } = await params
    const id = parseId(rawId, 'id')

    const result = await query<DbUpdateResult>(
      'DELETE FROM recurring_transactions WHERE id = ? AND user_id = ?',
      [id, session.userId]
    )

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error deleting recurring:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
