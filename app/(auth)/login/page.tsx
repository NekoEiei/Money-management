'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await res.json()

      if (res.ok) {
        router.push('/dashboard')
      } else {
        setError(data.error || 'Login failed')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const useDemoParams = () => {
    setEmail('demo@neon.money')
    setPassword('demo1234')
  }

  return (
    <div className="login-page">
      <div className="login-bg-glow"></div>
      <div className="card login-card">
        <div className="login-logo">
          <div className="login-logo-icon">N</div>
          <h1 className="login-title">Neon Street <span>Money</span></h1>
          <p className="login-subtitle">ระบบจัดการการเงินส่วนตัวแห่งอนาคต</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form className="login-form" onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <div className="demo-hint">
          ทดลองใช้งานด้วย: <br/>
          <span style={{cursor: 'pointer'}} onClick={useDemoParams}>Email: <code>demo@neon.money</code> / Pass: <code>demo1234</code></span>
        </div>
      </div>
    </div>
  )
}
