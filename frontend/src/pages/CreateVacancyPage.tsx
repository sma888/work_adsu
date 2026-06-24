import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createVacancy, fetchFaculties } from '../api/client'
import { useUser } from '../context/UserContext'
import type { Faculty } from '../types'

export function CreateVacancyPage() {
  const { userId, employer } = useUser()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [salary, setSalary] = useState('')
  const [forStudents, setForStudents] = useState(true)
  const [targetCourse, setTargetCourse] = useState('')
  const [facultyId, setFacultyId] = useState('')
  const [faculties, setFaculties] = useState<Faculty[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchFaculties().then(setFaculties).catch(() => {})
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const vacancy = await createVacancy({
        title,
        description,
        salary: salary ? Number(salary) : undefined,
        forStudents,
        targetCourse: targetCourse ? Number(targetCourse) : undefined,
        faculty: facultyId ? { id: Number(facultyId), name: '' } : undefined,
        employer: { id: userId, companyName: employer?.displayName ?? '' },
      })
      navigate(`/vacancies/${vacancy.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Новая вакансия</h1>
        <p>Заполните информацию о вакансии для публикации</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="title">Название *</label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Junior Frontend-разработчик"
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="description">Описание *</label>
            <textarea
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Опишите обязанности, требования и условия..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="salary">Зарплата (₽)</label>
            <input
              id="salary"
              type="number"
              min={0}
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="45000"
            />
          </div>

          <div className="form-group">
            <label htmlFor="course">Целевой курс</label>
            <select
              id="course"
              value={targetCourse}
              onChange={(e) => setTargetCourse(e.target.value)}
            >
              <option value="">Не указан</option>
              {[1, 2, 3, 4, 5, 6].map((c) => (
                <option key={c} value={c}>
                  {c} курс
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="faculty">Факультет</label>
            <select
              id="faculty"
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
            >
              <option value="">Не указан</option>
              {faculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>&nbsp;</label>
            <div className="checkbox-row">
              <input
                id="forStudents"
                type="checkbox"
                checked={forStudents}
                onChange={(e) => setForStudents(e.target.checked)}
              />
              <label htmlFor="forStudents">Для студентов</label>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Сохранение…' : 'Опубликовать'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
          >
            Отмена
          </button>
        </div>
      </form>
    </>
  )
}
