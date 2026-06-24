import { Link } from 'react-router-dom'
import type { Vacancy } from '../types'

interface VacancyCardProps {
  vacancy: Vacancy
  showActions?: boolean
  onApply?: (id: string) => void
  onDelete?: (id: string) => void
  applied?: boolean
  isEmployer?: boolean
}

export function VacancyCard({
  vacancy,
  showActions = true,
  onApply,
  onDelete,
  applied,
  isEmployer,
}: VacancyCardProps) {
  return (
    <article className="vacancy-card">
      <div className="vacancy-card-header">
        <h3>
          <Link to={`/vacancies/${vacancy.id}`}>{vacancy.title}</Link>
        </h3>
        {vacancy.salary != null && (
          <span className="vacancy-salary">
            {vacancy.salary.toLocaleString('ru-RU')} ₽
          </span>
        )}
      </div>

      {vacancy.employer && (
        <p className="vacancy-company">{vacancy.employer.companyName}</p>
      )}

      <p className="vacancy-desc">{vacancy.description}</p>

      <div className="vacancy-tags">
        {vacancy.forStudents && <span className="tag student">Для студентов</span>}
        {vacancy.targetCourse != null && (
          <span className="tag course">{vacancy.targetCourse} курс</span>
        )}
        {vacancy.faculty && <span className="tag">{vacancy.faculty.name}</span>}
      </div>

      {showActions && (
        <div className="vacancy-card-actions">
          <Link to={`/vacancies/${vacancy.id}`} className="btn btn-secondary btn-sm">
            Подробнее
          </Link>
          {!isEmployer && onApply && (
            <button
              className="btn btn-primary btn-sm"
              disabled={applied}
              onClick={() => onApply(vacancy.id)}
            >
              {applied ? 'Отклик отправлен' : 'Откликнуться'}
            </button>
          )}
          {isEmployer && onDelete && (
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(vacancy.id)}
            >
              Удалить
            </button>
          )}
        </div>
      )}
    </article>
  )
}
