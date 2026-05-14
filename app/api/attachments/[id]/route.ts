import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parseId } from '@/lib/validation'
import { readUpload, deleteUpload, UploadError } from '@/lib/storage'

interface AttachmentRow {
  id: number
  user_id: number
  storage_key: string
  original_name: string
  mime_type: string
  size_bytes: number
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: rawId } = await params
    const id = parseId(rawId, 'id')

    const rows = await query<AttachmentRow[]>(
      'SELECT * FROM attachments WHERE id = ? AND user_id = ?',
      [id, session.userId]
    )
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const att = rows[0]

    const { buffer } = await readUpload(session.userId, att.storage_key)
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': att.mime_type,
        'Content-Disposition': `inline; filename="${encodeURIComponent(att.original_name)}"`,
        'Content-Length': String(att.size_bytes),
        'Cache-Control': 'private, max-age=300',
      },
    })
  } catch (error) {
    if (error instanceof ValidationError || error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error reading attachment:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: rawId } = await params
    const id = parseId(rawId, 'id')

    const rows = await query<AttachmentRow[]>(
      'SELECT * FROM attachments WHERE id = ? AND user_id = ?',
      [id, session.userId]
    )
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    await query('DELETE FROM attachments WHERE id = ? AND user_id = ?', [id, session.userId])
    await deleteUpload(session.userId, rows[0].storage_key)

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError || error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error deleting attachment:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
