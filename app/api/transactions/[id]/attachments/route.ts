import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parseId } from '@/lib/validation'
import { saveUpload, UploadError } from '@/lib/storage'
import type { Attachment, DbInsertResult } from '@/types'

async function assertTransactionOwnership(transactionId: number, userId: number): Promise<void> {
  const rows = await query<{ id: number }[]>(
    'SELECT id FROM transactions WHERE id = ? AND user_id = ?',
    [transactionId, userId]
  )
  if (rows.length === 0) {
    throw new ValidationError('transaction not found')
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: rawId } = await params
    const txId = parseId(rawId, 'transaction_id')
    await assertTransactionOwnership(txId, session.userId)

    const rows = await query<Attachment[]>(
      `SELECT id, transaction_id, original_name, mime_type, size_bytes, created_at
       FROM attachments WHERE transaction_id = ? AND user_id = ? ORDER BY id ASC`,
      [txId, session.userId]
    )
    return NextResponse.json(rows)
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error listing attachments:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: rawId } = await params
    const txId = parseId(rawId, 'transaction_id')
    await assertTransactionOwnership(txId, session.userId)

    const form = await request.formData()
    const file = form.get('file')
    if (!(file instanceof File)) {
      throw new ValidationError('file is required')
    }

    const saved = await saveUpload(session.userId, file)

    const result = await query<DbInsertResult>(
      `INSERT INTO attachments
         (user_id, transaction_id, storage_key, original_name, mime_type, size_bytes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [session.userId, txId, saved.storage_key, file.name.slice(0, 255), saved.mime_type, saved.size_bytes]
    )

    return NextResponse.json({ success: true, id: result.insertId })
  } catch (error) {
    if (error instanceof ValidationError || error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error uploading attachment:', error)
    return NextResponse.json({ error: 'Failed to upload' }, { status: 500 })
  }
}
