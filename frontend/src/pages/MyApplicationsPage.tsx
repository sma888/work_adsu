import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchApplicationsByApplicant } from '../api/client'
import { useUser } from '../context/UserContext'
import type { Application } from '../types'

export function MyApplicationsPage() {
  const { userId, loading: userLoading } = useUser()
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setApplications(await fetchApplicationsByApplicant(userId))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (!userLoading) load()
  }, [load, userLoading])

  if (userLoading || loading) return <div className="loading">Загрузка…</div>

  return (
    <>
      <header className="page-header">
        <h1>Мои отклики</h1>
        <p>Отслеживайте статус ваших откликов на вакансии</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {applications.length === 0 ? (
        <div className="empty-state">
          <h3>Вы ещё не откликались</h3>
          <p>
            <Link to="/">Перейти к вакансиям</Link>
          </p>
        </div>
      ) : (
        <div className="applications-list">
          {applications.map((app) => (
            <div key={app.id} className="application-row">
              <div className="applicant-info">
                <strong>
                  <Link to={`/vacancies/${app.vacancy?.id}`}>
                    {app.vacancy?.title ?? 'Вакансия'}
                  </Link>
                </strong>
                <span>{app.vacancy?.employer?.companyName}</span>
                {app.coverLetter && <span>{app.coverLetter}</span>}
              </div>
              <span className={`status-badge status-${app.status?.code ?? 'SENT'}`}>
                {app.status?.name ?? 'Отправлено'}
              </span>
              {app.vacancy?.employer?.id && (
                <Link
                  to={`/chat?employerId=${app.vacancy.employer.id}`}
                  className="btn btn-secondary btn-sm"
                >
                  Написать
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
