import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationContext'
import type { AppNotification } from '../types'

export function NotificationBar() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  function handleClick(n: AppNotification) {
    markAsRead(n.id)
    if (n.link) {
      navigate(n.link)
      setOpen(false)
    }
  }

  const iconFor = (type: AppNotification['type']) => {
    switch (type) {
      case 'message': return '💬'
      case 'application': return '📩'
      case 'status': return '✅'
      default: return 'ℹ️'
    }
  }

  return (
    <div className="notification-bar">
      <button
        className="notification-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-label="Уведомления"
      >
        🔔
        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </button>

      {open && (
        <>
          <div className="notification-overlay" onClick={() => setOpen(false)} />
          <div className="notification-panel">
            <div className="notification-panel-header">
              <strong>Уведомления</strong>
              {unreadCount > 0 && (
                <button className="btn-ghost-sm" onClick={markAllAsRead}>
                  Прочитать все
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="notification-empty">Нет уведомлений</p>
            ) : (
              <ul className="notification-list">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`notification-item${n.read ? ' read' : ''}`}
                    onClick={() => handleClick(n)}
                  >
                    <span className="notification-item-icon">{iconFor(n.type)}</span>
                    <div>
                      <strong>{n.title}</strong>
                      <p>{n.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export function NotificationStrip() {
  const { notifications } = useNotifications()
  const latest = notifications.find((n) => !n.read)
  if (!latest) return null

  return (
    <div className="notification-strip">
      <span>{iconForType(latest.type)}</span>
      <span>{latest.text}</span>
      {latest.link && <Link to={latest.link}>Перейти →</Link>}
    </div>
  )
}

function iconForType(type: AppNotification['type']) {
  switch (type) {
    case 'message': return '💬'
    case 'application': return '📩'
    case 'status': return '✅'
    default: return 'ℹ️'
  }
}
