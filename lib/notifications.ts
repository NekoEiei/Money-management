import { query } from './db'

export type NotificationType =
  | 'budget_exceeded'
  | 'budget_warning'
  | 'recurring_due'
  | 'goal_reached'

interface NotificationInput {
  userId: number
  type: NotificationType
  title: string
  message?: string
  relatedId?: number | null
  dedupeWithinHours?: number
}

export async function createNotification({
  userId,
  type,
  title,
  message,
  relatedId = null,
  dedupeWithinHours = 24,
}: NotificationInput): Promise<void> {
  if (dedupeWithinHours > 0) {
    const existing = await query<{ id: number }[]>(
      `SELECT id FROM notifications
       WHERE user_id = ? AND type = ?
         AND (related_id <=> ?)
         AND created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
       LIMIT 1`,
      [userId, type, relatedId, dedupeWithinHours]
    )
    if (existing.length > 0) return
  }

  await query(
    `INSERT INTO notifications (user_id, type, title, message, related_id)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, type, title, message ?? null, relatedId]
  )
}

interface BudgetRow {
  category_id: number
  category_name: string
  limit_amount: string | number
  spent: string | number | null
}

interface RecurringRow {
  id: number
  description: string | null
  category_name: string
  next_date: string
  amount: string | number
}

interface GoalRow {
  id: number
  name: string
  target_amount: string | number
  current_amount: string | number
}

export async function generateNotificationsForUser(userId: number): Promise<void> {
  const monthStr = new Date().toISOString().slice(0, 7)

  const budgets = await query<BudgetRow[]>(
    `SELECT b.category_id, c.name AS category_name, b.limit_amount,
       COALESCE(SUM(CASE WHEN t.type='expense' AND t.transfer_group_id IS NULL THEN t.amount END), 0) AS spent
     FROM budgets b
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN transactions t
       ON t.category_id = b.category_id
       AND t.user_id = b.user_id
       AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
     WHERE b.user_id = ?
     GROUP BY b.id, b.category_id, c.name, b.limit_amount`,
    [monthStr, userId]
  )

  for (const b of budgets) {
    const limit = Number(b.limit_amount)
    const spent = Number(b.spent) || 0
    if (limit <= 0) continue
    const pct = (spent / limit) * 100
    if (spent > limit) {
      await createNotification({
        userId,
        type: 'budget_exceeded',
        title: `เกินงบ "${b.category_name}"`,
        message: `ใช้ ${spent.toFixed(2)} จากงบ ${limit.toFixed(2)} บาท`,
        relatedId: b.category_id,
        dedupeWithinHours: 24,
      })
    } else if (pct >= 80) {
      await createNotification({
        userId,
        type: 'budget_warning',
        title: `ใกล้เกินงบ "${b.category_name}"`,
        message: `ใช้ไปแล้ว ${Math.round(pct)}% ของงบประจำเดือน`,
        relatedId: b.category_id,
        dedupeWithinHours: 24,
      })
    }
  }

  const upcoming = await query<RecurringRow[]>(
    `SELECT r.id, r.description, c.name AS category_name, r.next_date, r.amount
     FROM recurring_transactions r
     JOIN categories c ON c.id = r.category_id
     WHERE r.user_id = ? AND r.is_active = TRUE
       AND r.next_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 3 DAY)`,
    [userId]
  )

  for (const r of upcoming) {
    await createNotification({
      userId,
      type: 'recurring_due',
      title: `รายการประจำใกล้ถึงกำหนด`,
      message: `${r.description || r.category_name} — ${Number(r.amount).toFixed(2)} บาท วันที่ ${String(r.next_date).slice(0, 10)}`,
      relatedId: r.id,
      dedupeWithinHours: 24,
    })
  }

  const goals = await query<GoalRow[]>(
    `SELECT id, name, target_amount, current_amount FROM saving_goals WHERE user_id = ?`,
    [userId]
  )
  for (const g of goals) {
    if (Number(g.current_amount) >= Number(g.target_amount) && Number(g.target_amount) > 0) {
      await createNotification({
        userId,
        type: 'goal_reached',
        title: `🎉 บรรลุเป้าหมาย "${g.name}"`,
        message: `คุณออมครบ ${Number(g.target_amount).toFixed(2)} บาทแล้ว`,
        relatedId: g.id,
        dedupeWithinHours: 24 * 30,
      })
    }
  }
}
