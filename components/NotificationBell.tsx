'use client'

import { useEffect, useState, useRef } from 'react'
import { Bell, Check, AlertCircle, AlertTriangle, Repeat, Target } from 'lucide-react'
import type { Notification } from '@/types'

const ICON_BY_TYPE: Record<string, React.ComponentType<{ size?: number }>> = {
  budget_exceeded: AlertCircle,
  budget_warning: AlertTriangle,
  recurring_due: Repeat,
  goal_reached: Target,
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  const refresh = () => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(data => {
        if (data?.items) {
          setItems(data.items)
          setUnread(data.unread || 0)
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    refresh()
    const t = setInterval(refresh, 60_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const markRead = async (id: number) => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    refresh()
  }

  const markAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    })
    refresh()
  }

  return (
    <div className="notif-wrap" ref={ref}>
      <button
        className="notif-trigger"
        onClick={() => setOpen(o => !o)}
        title="การแจ้งเตือน"
        type="button"
      >
        <Bell size={18} />
        {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="notif-popover card">
          <div className="notif-popover-head">
            <span className="notif-popover-title">การแจ้งเตือน</span>
            {unread > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={markAllRead} type="button">
                <Check size={14} />
                <span>อ่านทั้งหมด</span>
              </button>
            )}
          </div>
          <div className="notif-list">
            {items.length === 0 ? (
              <div className="empty-hint">ไม่มีการแจ้งเตือน</div>
            ) : (
              items.map(n => {
                const Icon = ICON_BY_TYPE[n.type] || Bell
                return (
                  <button
                    key={n.id}
                    className={`notif-item ${n.is_read ? '' : 'is-unread'}`}
                    onClick={() => markRead(n.id)}
                    type="button"
                  >
                    <span className={`notif-item-icon notif-${n.type}`}>
                      <Icon size={14} />
                    </span>
                    <div className="notif-item-body">
                      <div className="notif-item-title">{n.title}</div>
                      {n.message && <div className="notif-item-msg">{n.message}</div>}
                      <div className="notif-item-time">
                        {new Date(n.created_at).toLocaleString('th-TH', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </div>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
