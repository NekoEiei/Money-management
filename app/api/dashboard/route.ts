import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getServerSession } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const reqMonth = searchParams.get('month') // YYYY-MM
    
    // Use current month if not specified
    const dateObj = reqMonth ? new Date(`${reqMonth}-01`) : new Date()
    const monthStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`

    // 1. Get summary (income, expense, balance) for the month
    const summarySql = `
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions 
      WHERE user_id = ? AND DATE_FORMAT(transaction_date, '%Y-%m') = ?
    `
    const summaryResult = await query<any[]>(summarySql, [session.userId, monthStr])
    const summary = summaryResult[0] || { total_income: 0, total_expense: 0 }
    
    // 2. Get expenses by category for donut chart
    const categoryExpenseSql = `
      SELECT c.name, c.color, SUM(t.amount) as value
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? AND t.type = 'expense' AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
      GROUP BY c.id
      ORDER BY value DESC
    `
    const expensesByCategoryData = await query<any[]>(categoryExpenseSql, [session.userId, monthStr])
    const expensesByCategory = expensesByCategoryData.map(item => ({
      ...item,
      value: Number(item.value)
    }))
    
    // 3. Get monthly trend (last 6 months)
    const trendSql = `
      SELECT 
        DATE_FORMAT(transaction_date, '%Y-%m') as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions
      WHERE user_id = ? AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY month
      ORDER BY month ASC
    `
    const trendData = await query<any[]>(trendSql, [session.userId])
    const trend = trendData.map(item => ({
      ...item,
      income: Number(item.income),
      expense: Number(item.expense)
    }))
    
    // 4. Get saving goals
    const goalsData = await query<any[]>(
      'SELECT * FROM saving_goals WHERE user_id = ? ORDER BY target_date ASC',
      [session.userId]
    )
    const goals = goalsData.map(goal => ({
      ...goal,
      target_amount: Number(goal.target_amount),
      current_amount: Number(goal.current_amount)
    }))

    // 5. Get budgets vs actual for current month
    const budgetSql = `
      SELECT 
        c.id as category_id,
        c.name as category_name,
        c.color as category_color,
        b.limit_amount as budget_limit,
        SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END) as actual_spent
      FROM budgets b
      JOIN categories c ON b.category_id = c.id
      LEFT JOIN transactions t ON t.category_id = c.id AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
      WHERE b.user_id = ?
      GROUP BY c.id
    `
    const budgetData = await query<any[]>(budgetSql, [monthStr, session.userId])
    const budgets = budgetData.map(item => {
      const limit = Number(item.budget_limit)
      const spent = Number(item.actual_spent) || 0
      return {
        ...item,
        budget_limit: limit,
        actual_spent: spent,
        percent: limit > 0 ? (spent / limit * 100) : 0
      }
    })

    // 6. Get upcoming recurring transactions (top 3)
    const recurringSql = `
      SELECT r.*, c.name as category_name, c.icon as category_icon, c.color as category_color 
      FROM recurring_transactions r
      JOIN categories c ON r.category_id = c.id
      WHERE r.user_id = ? AND r.is_active = TRUE
      ORDER BY r.next_date ASC LIMIT 3
    `
    const recurring = await query(recurringSql, [session.userId])

    // 7. Get recent transactions (top 5)
    const recentSql = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color 
      FROM transactions t 
      LEFT JOIN categories c ON t.category_id = c.id 
      WHERE t.user_id = ?
      ORDER BY t.transaction_date DESC, t.id DESC LIMIT 5
    `
    const recent = await query(recentSql, [session.userId])

    return NextResponse.json({
      summary: {
        income: Number(summary.total_income) || 0,
        expense: Number(summary.total_expense) || 0,
        balance: (Number(summary.total_income) || 0) - (Number(summary.total_expense) || 0)
      },
      expensesByCategory,
      trend,
      goals,
      budgets,
      recurring,
      recent
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
