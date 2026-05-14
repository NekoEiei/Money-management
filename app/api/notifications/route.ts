import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { generateNotificationsForUser } from '@/lib/notifications'
import { ValidationError, parseId } from '@/lib/validation'
import type { Notification } from '@/types'

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const unreadOnly = searchParams.get('unread') === '1'

    try {
      await generateNotificationsForUser(session.userId)
    } catch (err) {
      console.error('Notification generation failed:', err)
    }

    const sql = `
      SELECT * FROM notifications
      WHERE user_id = ?${unreadOnly ? ' AND is_read = FALSE' : ''}
      ORDER BY is_read ASC, created_at DESC
      LIMIT 50
    `
    const items = await query<Notification[]>(sql, [session.userId])

    const countRows = await query<{ unread: number }[]>(
      'SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [session.userId]
    )

    return NextResponse.json({
      items: items.map(n => ({ ...n, is_read: Boolean(n.is_read) })),
      unread: countRows[0]?.unread ?? 0,
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()

    if (body.markAllRead) {
      await query(
        'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
        [session.userId]
      )
      return NextResponse.json({ success: true })
    }

    const id = parseId(body.id, 'id')
    await query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [id, session.userId]
    )
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error updating notification:', error)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
