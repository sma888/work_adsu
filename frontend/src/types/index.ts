export type UserRole = 'applicant' | 'employer'

export interface Faculty {
  id: number
  name: string
}

export interface EmployerProfile {
  id: string
  companyName: string
  description?: string
}

export interface ApplicantProfile {
  id: string
  firstName: string
  lastName: string
  title?: string
  salary?: number
}

export interface Vacancy {
  id: string
  title: string
  description: string
  salary?: number
  forStudents: boolean
  targetCourse?: number
  faculty?: Faculty
  employer?: EmployerProfile
  createdAt?: string
}

export interface ApplicationStatus {
  id?: number
  code: string
  name: string
}

export interface Application {
  id: string
  vacancy?: Vacancy
  applicant?: ApplicantProfile
  coverLetter?: string
  status?: ApplicationStatus
  createdAt?: string
}

export interface Message {
  id: string
  senderId: string
  text: string
  sentAt: string
  isRead?: boolean
}

export interface Chat {
  id: string
  applicant?: ApplicantProfile
  employer?: EmployerProfile
  createdAt?: string
}

export interface DemoUser {
  id: string
  email: string
  role: 'APPLICANT' | 'EMPLOYER'
  displayName: string
}

export interface VacancyFilters {
  forStudents?: boolean
  targetCourse?: number
  facultyId?: number
  salary?: number
}

export interface AppNotification {
  id: string
  type: 'application' | 'message' | 'status' | 'info'
  title: string
  text: string
  link?: string
  createdAt: string
  read: boolean
}

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  { code: 'SENT', name: 'Отправлено' },
  { code: 'ACCEPTED', name: 'Принято' },
  { code: 'REJECTED', name: 'Отказ' },
]

export function applicantName(applicant?: ApplicantProfile): string {
  if (!applicant) return 'Соискатель'
  return `${applicant.firstName} ${applicant.lastName}`.trim()
}
