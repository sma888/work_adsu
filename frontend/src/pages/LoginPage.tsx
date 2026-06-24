import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import type { UserRole } from '../types'

export function LoginPage() {
  const { login, applicant, employer, loading } = useUser()
  const navigate = useNavigate()

  function handleLogin(role: UserRole) {
    login(role)
    navigate('/')
  }

  if (loading) {
    return <div className="login-page"><div className="loading">Загрузка…</div></div>
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="sidebar-logo-icon">W</div>
          <h1>Work</h1>
          <p>Платформа вакансий для студентов и работодателей</p>
        </div>

        <p className="login-subtitle">Выберите аккаунт для входа</p>

        <div className="login-accounts">
          <button className="login-account-card applicant" onClick={() => handleLogin('applicant')}>
            <span className="login-account-icon">🎓</span>
            <div>
              <strong>Соискатель</strong>
              <span>{applicant?.displayName ?? 'Иван Петров'}</span>
              <span className="login-email">{applicant?.email}</span>
            </div>
          </button>

          <button className="login-account-card employer" onClick={() => handleLogin('employer')}>
            <span className="login-account-icon">🏢</span>
            <div>
              <strong>Работодатель</strong>
              <span>{employer?.displayName ?? 'TechCorp'}</span>
              <span className="login-email">{employer?.email}</span>
            </div>
          </button>
        </div>

        <p className="login-hint">Демо-режим: отдельные аккаунты без пароля</p>
      </div>
    </div>
  )
}
