import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  checkHasApplied,
  createApplication,
  createOrGetChat,
  fetchApplicationsByVacancy,
  fetchVacancyById,
  updateApplicationStatus,
  updateVacancy,
} from '../api/client'
import { useNotifications } from '../context/NotificationContext'
import { useUser } from '../context/UserContext'
import {
  APPLICATION_STATUSES,
  applicantName,
  type Application,
  type Vacancy,
} from '../types'

export function VacancyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { role, userId } = useUser()
  const { addNotification } = useNotifications()
  const isEmployer = role === 'employer'

  const [vacancy, setVacancy] = useState<Vacancy | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [applied, setApplied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editSalary, setEditSalary] = useState('')

  const loadVacancy = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const v = await fetchVacancyById(id)
      setVacancy(v)
      setEditTitle(v.title)
      setEditDescription(v.description)
      setEditSalary(v.salary != null ? String(v.salary) : '')
      if (!isEmployer) {
        const has = await checkHasApplied(id, userId)
        setApplied(has)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки вакансии')
      setVacancy(null)
    } finally {
      setLoading(false)
    }
  }, [id, isEmployer, userId])

  const loadApplications = useCallback(async () => {
    if (!id || !isEmployer) return
    try {
      setApplications(await fetchApplicationsByVacancy(id))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки откликов')
    }
  }, [id, isEmployer])

  useEffect(() => {
    loadVacancy()
  }, [loadVacancy])

  useEffect(() => {
    loadApplications()
  }, [loadApplications])

  async function handleApply(e: FormEvent) {
    e.preventDefault()
    if (!id) return
    setError('')
    setSuccess('')
    try {
      await createApplication(id, userId, coverLetter || undefined)
      setApplied(true)
      setShowApplyModal(false)
      setCoverLetter('')
      setSuccess('Отклик успешно отправлен!')
      addNotification({
        type: 'info',
        title: 'Отклик отправлен',
        text: `Вы откликнулись на «${vacancy?.title ?? 'вакансию'}»`,
        link: `/vacancies/${id}`,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка отклика')
    }
  }

  async function handleSave() {
    if (!id) return
    setError('')
    try {
      const updated = await updateVacancy(id, {
        title: editTitle,
        description: editDescription,
        salary: editSalary ? Number(editSalary) : undefined,
      })
      setVacancy(updated)
      setEditing(false)
      setSuccess('Вакансия обновлена')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения')
    }
  }

  async function handleStatusChange(applicationId: string, statusCode: string) {
    setError('')
    try {
      const updated = await updateApplicationStatus(applicationId, statusCode)
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? updated : a)),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка обновления статуса')
    }
  }

  async function handleOpenChat(applicantId: string, employerId: string) {
    try {
      const chat = await createOrGetChat(applicantId, employerId)
      navigate(`/chat?chatId=${chat.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка открытия чата')
    }
  }

  if (loading) return <div className="loading">Загрузка…</div>
  if (!vacancy) {
    return (
      <>
        {error && <div className="error-banner">{error}</div>}
        <div className="empty-state">
          <h3>Вакансия не найдена</h3>
          <p><Link to="/">Вернуться к списку</Link></p>
        </div>
      </>
    )
  }

  return (
    <>
      <header className="page-header">
        <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          ← Назад к списку
        </Link>
      </header>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      <div className="detail-layout">
        <div className="detail-main card card-body">
          {editing ? (
            <>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Название</label>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Описание</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Зарплата</label>
                <input
                  type="number"
                  value={editSalary}
                  onChange={(e) => setEditSalary(e.target.value)}
                />
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={handleSave}>
                  Сохранить
                </button>
                <button className="btn btn-secondary" onClick={() => setEditing(false)}>
                  Отмена
                </button>
              </div>
            </>
          ) : (
            <>
              <h1>{vacancy.title}</h1>
              <div className="detail-meta">
                {vacancy.employer && <span>{vacancy.employer.companyName}</span>}
                {vacancy.salary != null && (
                  <span>{vacancy.salary.toLocaleString('ru-RU')} ₽</span>
                )}
                {vacancy.forStudents && <span>Для студентов</span>}
                {vacancy.targetCourse != null && <span>{vacancy.targetCourse} курс</span>}
                {vacancy.faculty && <span>{vacancy.faculty.name}</span>}
              </div>
              <p className="detail-description">{vacancy.description}</p>
            </>
          )}
        </div>

        <aside className="side-panel">
          <h3>Действия</h3>
          {!isEmployer && !applied && (
            <button
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: 8 }}
              onClick={() => setShowApplyModal(true)}
            >
              Откликнуться
            </button>
          )}
          {!isEmployer && applied && (
            <>
              <p style={{ color: 'var(--success)', fontWeight: 500, marginBottom: 12 }}>
                Отклик отправлен
              </p>
              {vacancy.employer?.id && (
                <button
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() => handleOpenChat(userId, vacancy.employer!.id)}
                >
                  Написать работодателю
                </button>
              )}
            </>
          )}
          {isEmployer && !editing && (
            <button
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() => setEditing(true)}
            >
              Редактировать
            </button>
          )}
        </aside>
      </div>

      {isEmployer && (
        <section style={{ marginTop: 32 }}>
          <header className="page-header">
            <h2 style={{ fontSize: '1.25rem' }}>Отклики ({applications.length})</h2>
          </header>

          {applications.length === 0 ? (
            <div className="empty-state">
              <p>Пока нет откликов на эту вакансию</p>
            </div>
          ) : (
            <div className="applications-list">
              {applications.map((app) => (
                <div key={app.id} className="application-row">
                  <div className="applicant-info">
                    <strong>{applicantName(app.applicant)}</strong>
                    {app.applicant?.title && <span>{app.applicant.title}</span>}
                    {app.coverLetter && (
                      <span style={{ display: 'block', marginTop: 4 }}>{app.coverLetter}</span>
                    )}
                  </div>

                  <span className={`status-badge status-${app.status?.code ?? 'SENT'}`}>
                    {app.status?.name ?? 'Отправлено'}
                  </span>

                  <select
                    className="status-select"
                    value={app.status?.code ?? 'SENT'}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  {app.applicant?.id && vacancy.employer?.id && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        handleOpenChat(app.applicant!.id, vacancy.employer!.id)
                      }
                    >
                      Написать
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {showApplyModal && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Отклик на вакансию</h2>
            <p className="modal-subtitle">{vacancy.title}</p>
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label>Сопроводительное письмо (необязательно)</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Расскажите, почему вам интересна эта вакансия..."
                  maxLength={1000}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowApplyModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Отправить отклик
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
