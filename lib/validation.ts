import { query } from './db'

export class ValidationError extends Error {
  status = 400
  constructor(message: string) {
    super(message)
  }
}

export function parsePositiveAmount(value: unknown, field = 'amount'): number {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) {
    throw new ValidationError(`${field} must be a positive number`)
  }
  if (n > 9_999_999_999_999) {
    throw new ValidationError(`${field} exceeds maximum allowed value`)
  }
  return Math.round(n * 100) / 100
}

export function parseNonNegativeAmount(value: unknown, field = 'amount'): number {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) {
    throw new ValidationError(`${field} must be zero or a positive number`)
  }
  if (n > 9_999_999_999_999) {
    throw new ValidationError(`${field} exceeds maximum allowed value`)
  }
  return Math.round(n * 100) / 100
}

export function parseTransactionType(value: unknown): 'income' | 'expense' {
  if (value !== 'income' && value !== 'expense') {
    throw new ValidationError('type must be "income" or "expense"')
  }
  return value
}

export function parseFrequency(value: unknown): 'daily' | 'weekly' | 'monthly' | 'yearly' {
  if (value === 'daily' || value === 'weekly' || value === 'monthly' || value === 'yearly') {
    return value
  }
  throw new ValidationError('frequency must be one of: daily, weekly, monthly, yearly')
}

export function parseDateString(value: unknown, field = 'date'): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError(`${field} must be in YYYY-MM-DD format`)
  }
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) {
    throw new ValidationError(`${field} is not a valid date`)
  }
  return value
}

export function parseId(value: unknown, field = 'id'): number {
  const n = Number(value)
  if (!Number.isInteger(n) || n <= 0) {
    throw new ValidationError(`${field} must be a positive integer`)
  }
  return n
}

export function parseString(value: unknown, field: string, maxLen = 255, required = true): string {
  if (value === undefined || value === null || value === '') {
    if (required) throw new ValidationError(`${field} is required`)
    return ''
  }
  if (typeof value !== 'string') {
    throw new ValidationError(`${field} must be a string`)
  }
  const trimmed = value.trim()
  if (required && trimmed.length === 0) {
    throw new ValidationError(`${field} is required`)
  }
  if (trimmed.length > maxLen) {
    throw new ValidationError(`${field} must be at most ${maxLen} characters`)
  }
  return trimmed
}

export function parseCurrency(value: unknown): string {
  const valid = ['THB', 'USD', 'EUR', 'JPY', 'GBP', 'CNY', 'KRW', 'SGD', 'AUD', 'HKD', 'MYR']
  if (typeof value === 'string' && valid.includes(value.toUpperCase())) {
    return value.toUpperCase()
  }
  throw new ValidationError(`currency must be one of: ${valid.join(', ')}`)
}

export function parseAccountType(value: unknown): 'cash' | 'bank' | 'credit' | 'ewallet' | 'investment' | 'other' {
  const valid = ['cash', 'bank', 'credit', 'ewallet', 'investment', 'other'] as const
  if (typeof value === 'string' && (valid as readonly string[]).includes(value)) {
    return value as typeof valid[number]
  }
  throw new ValidationError(`account type must be one of: ${valid.join(', ')}`)
}

export function parseHexColor(value: unknown, fallback = '#bc13fe'): string {
  if (value === undefined || value === null || value === '') return fallback
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) {
    throw new ValidationError('color must be a hex code like #bc13fe')
  }
  return value
}

export async function assertAccountOwnership(
  accountId: number,
  userId: number
): Promise<void> {
  const rows = await query<{ id: number }[]>(
    'SELECT id FROM accounts WHERE id = ? AND user_id = ? AND is_archived = FALSE',
    [accountId, userId]
  )
  if (rows.length === 0) {
    throw new ValidationError('account not found or not owned by user')
  }
}

export async function assertCategoryOwnership(
  categoryId: number,
  userId: number,
  expectedType?: 'income' | 'expense'
): Promise<void> {
  const rows = await query<{ id: number; type: string }[]>(
    'SELECT id, type FROM categories WHERE id = ? AND user_id = ?',
    [categoryId, userId]
  )
  if (rows.length === 0) {
    throw new ValidationError('category not found or not owned by user')
  }
  if (expectedType && rows[0].type !== expectedType) {
    throw new ValidationError(`category type must be ${expectedType}`)
  }
}
