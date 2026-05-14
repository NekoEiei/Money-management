export type TransactionType = 'income' | 'expense'
export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly'
export type AccountType = 'cash' | 'bank' | 'credit' | 'ewallet' | 'investment' | 'other'

export interface Account {
  id: number
  user_id: number
  name: string
  type: AccountType
  icon: string
  color: string
  opening_balance: number
  is_archived: boolean
  currency: string
  created_at?: string
}

export interface AccountWithBalance extends Account {
  balance: number
  income_total: number
  expense_total: number
  transfer_in: number
  transfer_out: number
}

export interface User {
  id: number
  name: string
  email: string
  default_currency?: string
}

export type CurrencyCode = 'THB' | 'USD' | 'EUR' | 'JPY' | 'GBP' | 'CNY' | 'KRW' | 'SGD' | 'AUD' | 'HKD' | 'MYR'

export interface Category {
  id: number
  user_id: number
  name: string
  type: TransactionType
  icon: string
  color: string
}

export interface Transaction {
  id: number
  user_id: number
  category_id: number | null
  account_id: number | null
  goal_id: number | null
  type: TransactionType
  amount: number
  description: string | null
  transaction_date: string
  transfer_group_id: string | null
  created_at?: string
  updated_at?: string
  category_name?: string | null
  category_icon?: string | null
  category_color?: string | null
  account_name?: string | null
  goal_name?: string | null
  attachment_count?: number
}

export interface Attachment {
  id: number
  user_id: number
  transaction_id: number
  storage_key: string
  original_name: string
  mime_type: string
  size_bytes: number
  created_at: string
}

export interface Notification {
  id: number
  user_id: number
  type: string
  title: string
  message: string | null
  related_id: number | null
  is_read: boolean
  created_at: string
}

export interface SavingGoal {
  id: number
  user_id: number
  name: string
  target_amount: number
  current_amount: number
  target_date: string | null
  color: string
  created_at?: string
}

export interface Budget {
  id: number
  user_id: number
  category_id: number
  limit_amount: number
  category_name?: string
  category_color?: string
}

export interface BudgetWithProgress {
  category_id: number
  category_name: string
  category_color: string
  budget_limit: number
  actual_spent: number
  percent: number
}

export interface RecurringTransaction {
  id: number
  user_id: number
  category_id: number
  amount: number
  description: string | null
  frequency: Frequency
  next_date: string
  last_processed: string | null
  is_active: boolean
  category_name?: string
  category_icon?: string
  category_color?: string
}

export interface CategoryExpense {
  name: string
  color: string
  value: number
}

export interface MonthlyTrendPoint {
  month: string
  income: number
  expense: number
}

export interface DashboardData {
  summary: {
    income: number
    expense: number
    balance: number
  }
  expensesByCategory: CategoryExpense[]
  trend: MonthlyTrendPoint[]
  goals: SavingGoal[]
  budgets: BudgetWithProgress[]
  recurring: RecurringTransaction[]
  recent: Transaction[]
  accounts: AccountWithBalance[]
}

export interface ApiError {
  error: string
}

export interface ApiSuccess {
  success: true
  id?: number
  processed?: number
}

export interface DbInsertResult {
  insertId: number
  affectedRows: number
}

export interface DbUpdateResult {
  affectedRows: number
  changedRows?: number
}

export interface CountRow {
  total: number
}
