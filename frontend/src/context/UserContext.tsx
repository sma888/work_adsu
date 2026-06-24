import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { fetchDemoUsers } from '../api/client'
import type { DemoUser, UserRole } from '../types'

interface UserContextValue {
  role: UserRole | null
  userId: string
  displayName: string
  email: string
  applicant: DemoUser | null
  employer: DemoUser | null
  loading: boolean
  isAuthenticated: boolean
  login: (role: UserRole) => void
  logout: () => void
}

const UserContext = createContext<UserContextValue | null>(null)

const SESSION_KEY = 'work_session'

export function UserProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem(SESSION_KEY) as UserRole | null
    return saved === 'applicant' || saved === 'employer' ? saved : null
  })
  const [applicant, setApplicant] = useState<DemoUser | null>(null)
  const [employer, setEmployer] = useState<DemoUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDemoUsers()
      .then((data) => {
        setApplicant(data.applicant)
        setEmployer(data.employer)
      })
      .catch(() => {
        setApplicant({
          id: '11111111-1111-1111-1111-111111111111',
          email: 'ivan.student@university.ru',
          role: 'APPLICANT',
          displayName: 'Иван Петров',
        })
        setEmployer({
          id: '22222222-2222-2222-2222-222222222222',
          email: 'hr@techcorp.ru',
          role: 'EMPLOYER',
          displayName: 'TechCorp',
        })
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback((r: UserRole) => {
    setRole(r)
    localStorage.setItem(SESSION_KEY, r)
  }, [])

  const logout = useCallback(() => {
    setRole(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  const currentUser = role === 'employer' ? employer : role === 'applicant' ? applicant : null

  return (
    <UserContext.Provider
      value={{
        role,
        userId: currentUser?.id ?? '',
        displayName: currentUser?.displayName ?? '',
        email: currentUser?.email ?? '',
        applicant,
        employer,
        loading,
        isAuthenticated: role !== null,
        login,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within UserProvider')
  return ctx
}
