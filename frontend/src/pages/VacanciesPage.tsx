import { useCallback, useEffect, useState } from 'react'

import {
  createApplication,
  deleteVacancy,
  fetchApplicationsByApplicant,
  fetchFaculties,
  fetchVacancies,
} from '../api/client'

import { VacancyCard } from '../components/VacancyCard'

import { useNotifications } from '../context/NotificationContext'

import { useUser } from '../context/UserContext'

import type { Faculty, Vacancy, VacancyFilters } from '../types'



export function VacanciesPage() {

  const { role, userId, employer, loading: userLoading } = useUser()

  const { addNotification } = useNotifications()

  const isEmployer = role === 'employer'



  const [vacancies, setVacancies] = useState<Vacancy[]>([])

  const [faculties, setFaculties] = useState<Faculty[]>([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [success, setSuccess] = useState('')

  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set())



  const [filters, setFilters] = useState<VacancyFilters>({

    forStudents: undefined,

    targetCourse: undefined,

    facultyId: undefined,

    salary: undefined,

  })



  const loadApplied = useCallback(async () => {

    if (isEmployer || !userId) return

    try {

      const apps = await fetchApplicationsByApplicant(userId)

      setAppliedIds(new Set(apps.map((a) => a.vacancy?.id).filter(Boolean) as string[]))

    } catch {

      // ignore

    }

  }, [isEmployer, userId])



  const load = useCallback(async () => {

    setLoading(true)

    setError('')

    try {

      const data = await fetchVacancies(isEmployer ? {} : filters)

      setVacancies(

        isEmployer ? data.filter((v) => v.employer?.id === employer?.id) : data,

      )

    } catch (e) {

      setError(e instanceof Error ? e.message : 'Ошибка загрузки')

    } finally {

      setLoading(false)

    }

  }, [filters, isEmployer, employer?.id])



  useEffect(() => {

    fetchFaculties().then(setFaculties).catch(() => {})

  }, [])



  useEffect(() => {

    if (!userLoading) {

      load()

      loadApplied()

    }

  }, [load, loadApplied, userLoading])



  async function handleApply(vacancyId: string) {

    setError('')

    setSuccess('')

    try {

      await createApplication(vacancyId, userId)

      setAppliedIds((prev) => new Set(prev).add(vacancyId))

      const vacancy = vacancies.find((v) => v.id === vacancyId)

      setSuccess('Отклик успешно отправлен!')

      addNotification({

        type: 'info',

        title: 'Отклик отправлен',

        text: `Вы откликнулись на «${vacancy?.title ?? 'вакансию'}»`,

        link: `/vacancies/${vacancyId}`,

      })

    } catch (e) {

      setError(e instanceof Error ? e.message : 'Ошибка отклика')

    }

  }



  async function handleDelete(vacancyId: string) {

    if (!confirm('Удалить вакансию? Все отклики также будут удалены.')) return

    setError('')

    try {

      await deleteVacancy(vacancyId)

      setVacancies((prev) => prev.filter((v) => v.id !== vacancyId))

    } catch (e) {

      setError(e instanceof Error ? e.message : 'Ошибка удаления')

    }

  }



  if (userLoading) return <div className="loading">Загрузка…</div>



  return (

    <>

      <header className="page-header">

        <h1>{isEmployer ? 'Мои вакансии' : 'Вакансии'}</h1>

        <p>

          {isEmployer

            ? 'Управляйте вакансиями и просматривайте отклики'

            : 'Найдите подходящую стажировку или работу'}

        </p>

      </header>



      {!isEmployer && (

        <div className="filters-bar">

          <div className="filter-group">

            <label>Для студентов</label>

            <select

              value={filters.forStudents === undefined ? '' : String(filters.forStudents)}

              onChange={(e) =>

                setFilters((f) => ({

                  ...f,

                  forStudents: e.target.value === '' ? undefined : e.target.value === 'true',

                }))

              }

            >

              <option value="">Все</option>

              <option value="true">Да</option>

              <option value="false">Нет</option>

            </select>

          </div>



          <div className="filter-group">

            <label>Курс</label>

            <select

              value={filters.targetCourse ?? ''}

              onChange={(e) =>

                setFilters((f) => ({

                  ...f,

                  targetCourse: e.target.value ? Number(e.target.value) : undefined,

                }))

              }

            >

              <option value="">Любой</option>

              {[1, 2, 3, 4, 5, 6].map((c) => (

                <option key={c} value={c}>

                  {c}

                </option>

              ))}

            </select>

          </div>



          <div className="filter-group">

            <label>Факультет</label>

            <select

              value={filters.facultyId ?? ''}

              onChange={(e) =>

                setFilters((f) => ({

                  ...f,

                  facultyId: e.target.value ? Number(e.target.value) : undefined,

                }))

              }

            >

              <option value="">Все</option>

              {faculties.map((fac) => (

                <option key={fac.id} value={fac.id}>

                  {fac.name}

                </option>

              ))}

            </select>

          </div>



          <div className="filter-group">

            <label>Зарплата от</label>

            <input

              type="number"

              placeholder="₽"

              value={filters.salary ?? ''}

              onChange={(e) =>

                setFilters((f) => ({

                  ...f,

                  salary: e.target.value ? Number(e.target.value) : undefined,

                }))

              }

            />

          </div>

        </div>

      )}



      {error && <div className="error-banner">{error}</div>}

      {success && <div className="success-banner">{success}</div>}



      {loading ? (

        <div className="loading">Загрузка вакансий…</div>

      ) : vacancies.length === 0 ? (

        <div className="empty-state">

          <h3>Вакансий не найдено</h3>

          <p>Попробуйте изменить фильтры или создайте новую вакансию</p>

        </div>

      ) : (

        <div className="vacancy-grid">

          {vacancies.map((v) => (

            <VacancyCard

              key={v.id}

              vacancy={v}

              isEmployer={isEmployer}

              applied={appliedIds.has(v.id)}

              onApply={!isEmployer ? handleApply : undefined}

              onDelete={isEmployer ? handleDelete : undefined}

            />

          ))}

        </div>

      )}

    </>

  )

}


