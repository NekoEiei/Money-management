import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'
import { processDueRecurringForUser } from '@/lib/recurring'
import type {
  CategoryExpense,
  MonthlyTrendPoint,
  SavingGoal,
  RecurringTransaction,
  Transaction,
  AccountWithBalance,
  Account,
} from '@/types'

interface SummaryRow {
  total_income: string | number | null
  total_expense: string | number | null
}

interface CategoryExpenseRow {
  name: string
  color: string
  value: string | number
}

interface TrendRow {
  month: string
  income: string | number
  expense: string | number
}

interface BudgetRow {
  category_id: number
  category_name: string
  category_color: string
  budget_limit: string | number
  actual_spent: string | number
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const reqMonth = searchParams.get('month')
    const monthValid = reqMonth && /^\d{4}-\d{2}$/.test(reqMonth)

    const dateObj = monthValid ? new Date(`${reqMonth}-01T00:00:00Z`) : new Date()
    const year = monthValid ? dateObj.getUTCFullYear() : dateObj.getFullYear()
    const monthNum = monthValid ? dateObj.getUTCMonth() + 1 : dateObj.getMonth() + 1
    const monthStr = `${year}-${String(monthNum).padStart(2, '0')}`

    try {
      await processDueRecurringForUser(session.userId)
    } catch (err) {
      console.error('Recurring processor failed:', err)
    }

    const summarySql = `
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions
      WHERE user_id = ?
        AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
        AND transfer_group_id IS NULL
    `
    const summaryResult = await query<SummaryRow[]>(summarySql, [session.userId, monthStr])
    const summary = summaryResult[0] ?? { total_income: 0, total_expense: 0 }

    const categoryExpenseSql = `
      SELECT c.name, c.color, SUM(t.amount) as value
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? AND t.type = 'expense'
        AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
        AND t.transfer_group_id IS NULL
      GROUP BY c.id
      ORDER BY value DESC
    `
    const expensesByCategoryData = await query<CategoryExpenseRow[]>(categoryExpenseSql, [session.userId, monthStr])
    const expensesByCategory: CategoryExpense[] = expensesByCategoryData.map(item => ({
      name: item.name,
      color: item.color,
      value: Number(item.value),
    }))

    const trendSql = `
      SELECT
        DATE_FORMAT(transaction_date, '%Y-%m') as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions
      WHERE user_id = ?
        AND transfer_group_id IS NULL
        AND transaction_date >= DATE_SUB(DATE(?), INTERVAL 5 MONTH)
        AND transaction_date < DATE_ADD(DATE(?), INTERVAL 1 MONTH)
      GROUP BY month
      ORDER BY month ASC
    `
    const anchorDate = `${monthStr}-01`
    const trendData = await query<TrendRow[]>(trendSql, [session.userId, anchorDate, anchorDate])
    const trend: MonthlyTrendPoint[] = trendData.map(item => ({
      month: item.month,
      income: Number(item.income),
      expense: Number(item.expense),
    }))

    const goalsData = await query<SavingGoal[]>(
      'SELECT * FROM saving_goals WHERE user_id = ? ORDER BY target_date ASC',
      [session.userId]
    )
    const goals: SavingGoal[] = goalsData.map(goal => ({
      ...goal,
      target_amount: Number(goal.target_amount),
      current_amount: Number(goal.current_amount),
    }))

    const budgetSql = `
      SELECT
        c.id as category_id,
        c.name as category_name,
        c.color as category_color,
        b.limit_amount as budget_limit,
        COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) as actual_spent
      FROM budgets b
      JOIN categories c ON b.category_id = c.id
      LEFT JOIN transactions t
        ON t.category_id = c.id
        AND t.user_id = b.user_id
        AND t.transfer_group_id IS NULL
        AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
      WHERE b.user_id = ?
      GROUP BY c.id, c.name, c.color, b.limit_amount
    `
    const budgetData = await query<BudgetRow[]>(budgetSql, [monthStr, session.userId])
    const budgets = budgetData.map(item => {
      const limit = Number(item.budget_limit)
      const spent = Number(item.actual_spent) || 0
      return {
        category_id: item.category_id,
        category_name: item.category_name,
        category_color: item.category_color,
        budget_limit: limit,
        actual_spent: spent,
        percent: limit > 0 ? (spent / limit) * 100 : 0,
      }
    })

    const recurringSql = `
      SELECT r.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM recurring_transactions r
      JOIN categories c ON r.category_id = c.id
      WHERE r.user_id = ? AND r.is_active = TRUE
      ORDER BY r.next_date ASC LIMIT 3
    `
    const recurring = await query<RecurringTransaction[]>(recurringSql, [session.userId])

    const recentSql = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
      ORDER BY t.transaction_date DESC, t.id DESC LIMIT 5
    `
    const recent = await query<Transaction[]>(recentSql, [session.userId])

    interface AccountAggregateRow {
      id: number; user_id: number; name: string; type: Account['type']
      icon: string; color: string; opening_balance: string | number
      is_archived: 0 | 1 | boolean; currency: string; created_at: string
      income_total: string | number | null
      expense_total: string | number | null
      transfer_in: string | number | null
      transfer_out: string | number | null
    }
    const accountRows = await query<AccountAggregateRow[]>(
      `SELECT a.*,
         COALESCE(SUM(CASE WHEN t.type='income'  AND t.transfer_group_id IS NULL THEN t.amount END),0) AS income_total,
         COALESCE(SUM(CASE WHEN t.type='expense' AND t.transfer_group_id IS NULL THEN t.amount END),0) AS expense_total,
         COALESCE(SUM(CASE WHEN t.type='income'  AND t.transfer_group_id IS NOT NULL THEN t.amount END),0) AS transfer_in,
         COALESCE(SUM(CASE WHEN t.type='expense' AND t.transfer_group_id IS NOT NULL THEN t.amount END),0) AS transfer_out
       FROM accounts a
       LEFT JOIN transactions t ON t.account_id = a.id AND t.user_id = a.user_id
       WHERE a.user_id = ? AND a.is_archived = FALSE
       GROUP BY a.id
       ORDER BY a.id ASC`,
      [session.userId]
    )
    const accounts: AccountWithBalance[] = accountRows.map(r => {
      const opening = Number(r.opening_balance)
      const income = Number(r.income_total)
      const expense = Number(r.expense_total)
      const tIn = Number(r.transfer_in)
      const tOut = Number(r.transfer_out)
      return {
        id: r.id,
        user_id: r.user_id,
        name: r.name,
        type: r.type,
        icon: r.icon,
        color: r.color,
        opening_balance: opening,
        is_archived: Boolean(r.is_archived),
        currency: r.currency || 'THB',
        created_at: r.created_at,
        income_total: income,
        expense_total: expense,
        transfer_in: tIn,
        transfer_out: tOut,
        balance: opening + income - expense + tIn - tOut,
      }
    })

    return NextResponse.json({
      summary: {
        income: Number(summary.total_income) || 0,
        expense: Number(summary.total_expense) || 0,
        balance: (Number(summary.total_income) || 0) - (Number(summary.total_expense) || 0),
      },
      expensesByCategory,
      trend,
      goals,
      budgets,
      recurring,
      recent,
      accounts,
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
