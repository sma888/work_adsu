import type {
  Application,
  Chat,
  DemoUser,
  Faculty,
  Message,
  Vacancy,
  VacancyFilters,
} from '../types'

const API = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text()
    try {
      const json = JSON.parse(text) as { message?: string; error?: string }
      throw new Error(json.message || json.error || text)
    } catch (e) {
      if (e instanceof Error && e.message !== text) throw e
      throw new Error(text || res.statusText)
    }
  }
  if (res.status === 204) return undefined as T
  const contentType = res.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return res.json()
  }
  return (await res.text()) as T
}

function buildQuery(filters: VacancyFilters): string {
  const params = new URLSearchParams()
  if (filters.forStudents != null) params.set('forStudents', String(filters.forStudents))
  if (filters.targetCourse != null) params.set('targetCourse', String(filters.targetCourse))
  if (filters.facultyId != null) params.set('facultyId', String(filters.facultyId))
  if (filters.salary != null) params.set('salary', String(filters.salary))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export async function fetchDemoUsers(): Promise<{ applicant: DemoUser; employer: DemoUser }> {
  return request(`${API}/demo/users`)
}

export async function fetchFaculties(): Promise<Faculty[]> {
  return request(`${API}/faculties`)
}

export async function fetchVacancies(filters: VacancyFilters = {}): Promise<Vacancy[]> {
  return request(`${API}/vacancies${buildQuery(filters)}`)
}

export async function fetchVacancyById(id: string): Promise<Vacancy> {
  return request(`${API}/vacancies/${id}`)
}

export async function createVacancy(
  vacancy: Partial<Vacancy> & { employer: { id: string } },
): Promise<Vacancy> {
  return request(`${API}/vacancies`, {
    method: 'POST',
    body: JSON.stringify(vacancy),
  })
}

export async function updateVacancy(id: string, patch: Partial<Vacancy>): Promise<Vacancy> {
  return request(`${API}/vacancies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(patch),
  })
}

export async function deleteVacancy(id: string): Promise<void> {
  await request(`${API}/vacancies/${id}`, { method: 'DELETE' })
}

export async function createApplication(
  vacancyId: string,
  applicantId: string,
  coverLetter?: string,
): Promise<{ message: string; id: string }> {
  return request(`${API}/applications`, {
    method: 'POST',
    body: JSON.stringify({
      vacancy: { id: vacancyId },
      applicant: { id: applicantId },
      coverLetter,
    }),
  })
}

export async function fetchApplicationsByVacancy(vacancyId: string): Promise<Application[]> {
  return request(`${API}/applications/vacancy/${vacancyId}`)
}

export async function fetchApplicationsByApplicant(applicantId: string): Promise<Application[]> {
  return request(`${API}/applications/applicant/${applicantId}`)
}

export async function checkHasApplied(
  vacancyId: string,
  applicantId: string,
): Promise<boolean> {
  const data = await request<{ applied: boolean }>(
    `${API}/applications/check?vacancyId=${vacancyId}&applicantId=${applicantId}`,
  )
  return data.applied
}

export async function updateApplicationStatus(
  applicationId: string,
  statusCode: string,
): Promise<Application> {
  return request(`${API}/applications/${applicationId}/status?code=${statusCode}`, {
    method: 'PATCH',
  })
}

export async function fetchUserChats(userId: string, isEmployer: boolean): Promise<Chat[]> {
  return request(`${API}/chats/user/${userId}?isEmployer=${isEmployer}`)
}

export async function fetchUnreadCount(userId: string, isEmployer: boolean): Promise<number> {
  const data = await request<{ count: number }>(
    `${API}/chats/unread?userId=${userId}&isEmployer=${isEmployer}`,
  )
  return data.count
}

export async function createOrGetChat(applicantId: string, employerId: string): Promise<Chat> {
  return request(`${API}/chats/init?applicantId=${applicantId}&employerId=${employerId}`, {
    method: 'POST',
  })
}

export async function fetchChatHistory(chatId: string, readerId: string): Promise<Message[]> {
  return request(`${API}/chats/${chatId}/messages?readerId=${readerId}`)
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string,
): Promise<Message> {
  return request(`${API}/chats/${chatId}/messages?senderId=${senderId}`, {
    method: 'POST',
    body: JSON.stringify(text),
  })
}
