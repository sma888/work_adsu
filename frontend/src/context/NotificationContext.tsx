import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  fetchApplicationsByApplicant,
  fetchApplicationsByVacancy,
  fetchUnreadCount,
  fetchVacancies,
} from '../api/client'
import { useUser } from './UserContext'
import type { AppNotification } from '../types'

interface NotificationContextValue {
  notifications: AppNotification[]
  unreadCount: number
  addNotification: (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'> & { id?: string }) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  refresh: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

const STORAGE_KEY = 'work_notifications_read'

function loadReadIds(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
  } catch {
    return new Set()
  }
}

function saveReadIds(ids: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { role, userId, isAuthenticated, employer } = useUser()
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const readIds = useRef(loadReadIds())
  const knownAppIds = useRef<Set<string>>(new Set())
  const knownStatuses = useRef<Map<string, string>>(new Map())
  const lastUnread = useRef(0)
  const initialized = useRef(false)

  const isEmployer = role === 'employer'

  const addNotification = useCallback(
    (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'> & { id?: string }) => {
      const id = n.id ?? `local-${Date.now()}-${Math.random()}`
      if (readIds.current.has(id)) return
      setNotifications((prev) => {
        if (prev.some((x) => x.id === id)) return prev
        return [
          {
            ...n,
            id,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 50)
      })
    },
    [],
  )

  const markAsRead = useCallback((id: string) => {
    readIds.current.add(id)
    saveReadIds(readIds.current)
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => {
      prev.forEach((n) => readIds.current.add(n.id))
      saveReadIds(readIds.current)
      return prev.map((n) => ({ ...n, read: true }))
    })
  }, [])

  const refresh = useCallback(async () => {
    if (!isAuthenticated || !userId || !role) return

    try {
      const unread = await fetchUnreadCount(userId, isEmployer)
      if (unread > lastUnread.current) {
        addNotification({
          id: `msg-unread-${unread}`,
          type: 'message',
          title: 'Новое сообщение',
          text: `У вас ${unread} непрочитанных сообщений`,
          link: '/chat',
        })
      }
      lastUnread.current = unread

      if (role === 'applicant') {
        const apps = await fetchApplicationsByApplicant(userId)
        for (const app of apps) {
          const statusCode = app.status?.code ?? 'SENT'
          const prevStatus = knownStatuses.current.get(app.id)
          if (
            initialized.current &&
            prevStatus &&
            prevStatus !== statusCode &&
            statusCode !== 'SENT'
          ) {
            addNotification({
              id: `status-${app.id}-${statusCode}`,
              type: 'status',
              title: 'Статус отклика изменён',
              text: `«${app.vacancy?.title ?? 'Вакансия'}»: ${app.status?.name ?? statusCode}`,
              link: app.vacancy?.id ? `/vacancies/${app.vacancy.id}` : '/my-applications',
            })
          }
          knownStatuses.current.set(app.id, statusCode)
          knownAppIds.current.add(app.id)
        }
      } else if (employer) {
        const vacancies = (await fetchVacancies()).filter(
          (v) => v.employer?.id === employer.id,
        )
        for (const v of vacancies) {
          const apps = await fetchApplicationsByVacancy(v.id)
          for (const app of apps) {
            if (!initialized.current) {
              knownAppIds.current.add(app.id)
              continue
            }
            if (!knownAppIds.current.has(app.id)) {
              knownAppIds.current.add(app.id)
              addNotification({
                id: `new-app-${app.id}`,
                type: 'application',
                title: 'Новый отклик',
                text: `${app.applicant?.firstName ?? ''} ${app.applicant?.lastName ?? ''} откликнулся на «${v.title}»`,
                link: `/vacancies/${v.id}`,
              })
            }
          }
        }
      }

      initialized.current = true
    } catch {
      // backend unavailable
    }
  }, [isAuthenticated, userId, role, isEmployer, employer, addNotification])

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([])
      knownAppIds.current.clear()
      knownStatuses.current.clear()
      lastUnread.current = 0
      initialized.current = false
      return
    }
    refresh()
    const interval = setInterval(refresh, 15000)
    return () => clearInterval(interval)
  }, [isAuthenticated, refresh])

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, refresh }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider')
  return ctx
}
