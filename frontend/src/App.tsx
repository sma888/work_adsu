import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useUser } from './context/UserContext'
import { ChatPage } from './pages/ChatPage'
import { CreateVacancyPage } from './pages/CreateVacancyPage'
import { LoginPage } from './pages/LoginPage'
import { MyApplicationsPage } from './pages/MyApplicationsPage'
import { VacanciesPage } from './pages/VacanciesPage'
import { VacancyDetailPage } from './pages/VacancyDetailPage'

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useUser()
  if (loading) return <div className="loading" style={{ minHeight: '100vh' }}>Загрузка…</div>
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function EmployerRoute({ children }: { children: ReactNode }) {
  const { role } = useUser()
  if (role !== 'employer') return <Navigate to="/" replace />
  return <>{children}</>
}

function ApplicantRoute({ children }: { children: ReactNode }) {
  const { role } = useUser()
  if (role !== 'applicant') return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  const { isAuthenticated, loading } = useUser()

  if (loading) {
    return <div className="loading" style={{ minHeight: '100vh' }}>Загрузка…</div>
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<VacanciesPage />} />
        <Route path="vacancies/:id" element={<VacancyDetailPage />} />
        <Route
          path="vacancies/new"
          element={
            <EmployerRoute>
              <CreateVacancyPage />
            </EmployerRoute>
          }
        />
        <Route
          path="my-applications"
          element={
            <ApplicantRoute>
              <MyApplicationsPage />
            </ApplicantRoute>
          }
        />
        <Route path="chat" element={<ChatPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
