import { mkdir, writeFile, unlink, readFile, stat } from 'fs/promises'
import { join, resolve, sep } from 'path'
import { randomUUID } from 'crypto'

const ROOT = process.env.UPLOAD_DIR
  ? resolve(process.env.UPLOAD_DIR)
  : resolve(process.cwd(), 'uploads')

const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
])

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
}

export class UploadError extends Error {
  status = 400
  constructor(message: string) { super(message) }
}

export interface SavedFile {
  storage_key: string
  mime_type: string
  size_bytes: number
}

export async function saveUpload(userId: number, file: File): Promise<SavedFile> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new UploadError(`mime type ${file.type} not allowed`)
  }
  if (file.size > MAX_BYTES) {
    throw new UploadError(`file exceeds 10MB limit`)
  }

  const ext = EXT_BY_MIME[file.type]
  const userDir = join(ROOT, String(userId))
  await mkdir(userDir, { recursive: true })

  const filename = `${randomUUID()}.${ext}`
  const fullPath = join(userDir, filename)

  const buf = Buffer.from(await file.arrayBuffer())
  await writeFile(fullPath, buf)

  return {
    storage_key: `${userId}/${filename}`,
    mime_type: file.type,
    size_bytes: file.size,
  }
}

export async function readUpload(userId: number, storageKey: string): Promise<{ buffer: Buffer; size: number }> {
  const safe = resolveSafeKey(userId, storageKey)
  const buffer = await readFile(safe)
  const s = await stat(safe)
  return { buffer, size: s.size }
}

export async function deleteUpload(userId: number, storageKey: string): Promise<void> {
  const safe = resolveSafeKey(userId, storageKey)
  try {
    await unlink(safe)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err
  }
}

function resolveSafeKey(userId: number, storageKey: string): string {
  if (!storageKey.startsWith(`${userId}/`)) {
    throw new UploadError('storage key does not belong to user')
  }
  const fullPath = resolve(ROOT, storageKey)
  const userRoot = resolve(ROOT, String(userId)) + sep
  if (!fullPath.startsWith(userRoot)) {
    throw new UploadError('invalid storage path')
  }
  return fullPath
}
