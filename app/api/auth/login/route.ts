import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { signJWT } from '@/lib/auth'
import { rateLimit, clientIdentifier } from '@/lib/rate-limit'
import bcrypt from 'bcryptjs'

interface UserRow {
  id: number
  name: string
  email: string
  password_hash: string
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'กรุณากรอกอีเมลและรหัสผ่าน' }, { status: 400 })
    }

    const ip = clientIdentifier(request)
    const ipLimit = rateLimit(`login:ip:${ip}`, 10, 15 * 60 * 1000)
    const emailLimit = rateLimit(`login:email:${email.toLowerCase()}`, 5, 15 * 60 * 1000)

    if (!ipLimit.allowed || !emailLimit.allowed) {
      const retryAt = Math.max(ipLimit.resetAt, emailLimit.resetAt)
      return NextResponse.json(
        { error: 'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณาลองใหม่ภายหลัง' },
        {
          status: 429,
          headers: { 'Retry-After': String(Math.ceil((retryAt - Date.now()) / 1000)) },
        }
      )
    }

    const users = await query<UserRow[]>('SELECT * FROM users WHERE email = ?', [email])

    if (users.length === 0) {
      return NextResponse.json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 })
    }

    const user = users[0]
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)

    if (!isPasswordValid) {
      return NextResponse.json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 })
    }

    const token = await signJWT({
      userId: user.id,
      email: user.email,
      name: user.name,
    })

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    })

    response.cookies.set({
      name: 'auth_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในระบบ' }, { status: 500 })
  }
}
