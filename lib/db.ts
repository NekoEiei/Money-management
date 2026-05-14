import mysql from 'mysql2/promise'

const required = ['DB_HOST', 'DB_USER', 'DB_NAME']
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`${key} environment variable is required`)
  }
}
if (process.env.DB_PASSWORD === undefined) {
  throw new Error('DB_PASSWORD environment variable is required (use empty string explicitly for no password in local dev)')
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+07:00',
})

export async function query<T = unknown>(sql: string, params?: unknown[]): Promise<T> {
  const [rows] = await pool.execute(sql, params as never)
  return rows as T
}

export default pool
