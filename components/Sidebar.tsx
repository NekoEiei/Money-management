'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import * as Icons from 'lucide-react'
import { LayoutDashboard, ReceiptText, LogOut, Wallet, Repeat, CreditCard, Settings } from 'lucide-react'

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Wallet size={24} strokeWidth={2.5} />
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">Neon Street</span>
          <span className="sidebar-logo-sub">Money</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">General</div>
        <Link 
          href="/dashboard" 
          className={`nav-item ${pathname === '/dashboard' ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} className="nav-icon" />
          <span>Dashboard</span>
        </Link>
        <Link
          href="/transactions"
          className={`nav-item ${pathname === '/transactions' ? 'active' : ''}`}
        >
          <ReceiptText size={18} className="nav-icon" />
          <span>Transactions</span>
        </Link>
        <Link
          href="/accounts"
          className={`nav-item ${pathname === '/accounts' ? 'active' : ''}`}
        >
          <CreditCard size={18} className="nav-icon" />
          <span>Accounts</span>
        </Link>
        <Link
          href="/recurring"
          className={`nav-item ${pathname === '/recurring' ? 'active' : ''}`}
        >
          <Repeat size={18} className="nav-icon" />
          <span>Recurring</span>
        </Link>
        <Link
          href="/settings"
          className={`nav-item ${pathname === '/settings' ? 'active' : ''}`}
        >
          <Settings size={18} className="nav-icon" />
          <span>Settings</span>
        </Link>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            <Icons.User size={20} />
          </div>
          <div className="user-details">
            <div className="user-name">User Account</div>
            <div className="user-email">user@neon.money</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  )
}
