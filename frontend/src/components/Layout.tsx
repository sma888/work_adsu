import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { NotificationBar, NotificationStrip } from './NotificationBar'
import { useUser } from '../context/UserContext'

export function Layout() {
  const { role, displayName, email, loading, logout } = useUser()
  const navigate = useNavigate()

  if (loading) {
    return <div className="loading" style={{ minHeight: '100vh' }}>Загрузка…</div>
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">W</div>
          Work
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Вакансии
          </NavLink>
          {role === 'applicant' && (
            <NavLink
              to="/my-applications"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Мои отклики
            </NavLink>
          )}
          {role === 'employer' && (
            <NavLink
              to="/vacancies/new"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Создать вакансию
            </NavLink>
          )}
          <NavLink
            to="/chat"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Сообщения
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-badge">
            <strong>{displayName}</strong>
            <span>{role === 'employer' ? 'Работодатель' : 'Соискатель'}</span>
            <span className="user-email">{email}</span>
          </div>
          <button className="btn btn-secondary btn-sm logout-btn" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="top-bar">
          <NotificationStrip />
          <NotificationBar />
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
