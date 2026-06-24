package ru.adygnet.work.config

import org.springframework.boot.CommandLineRunner
import org.springframework.stereotype.Component
import ru.adygnet.work.entity.*
import ru.adygnet.work.repository.*
import java.util.UUID

@Component
class DemoDataLoader(
    private val userRepository: UserRepository,
    private val applicantRepository: ApplicantRepository,
    private val employerRepository: EmployerRepository,
    private val facultyRepository: FacultyRepository,
    private val applicationStatusRepository: ApplicationStatusRepository,
    private val vacancyRepository: VacancyRepository,
    private val skillRepository: SkillRepository,
) : CommandLineRunner {

    override fun run(vararg args: String) {
        if (userRepository.count() > 0) return

        seedStatuses()
        val faculties = seedFaculties()
        val skills = seedSkills()
        seedUsers(faculties, skills)
        seedVacancies(faculties)
    }

    private fun seedStatuses() {
        listOf(
            ApplicationStatus(code = "SENT", name = "Отправлено"),
            ApplicationStatus(code = "ACCEPTED", name = "Принято"),
            ApplicationStatus(code = "REJECTED", name = "Отказ"),
        ).forEach { applicationStatusRepository.save(it) }
    }

    private fun seedFaculties(): List<Faculty> {
        val names = listOf(
            "Информатика и вычислительная техника",
            "Экономика и управление",
            "Юриспруденция",
            "Международные отношения",
            "Филология",
        )
        return names.map { facultyRepository.save(Faculty(name = it)) }
    }

    private fun seedSkills(): List<Skill> {
        val names = listOf("Java", "Kotlin", "Python", "SQL", "React", "Spring Boot")
        return names.map { skillRepository.save(Skill(name = it)) }
    }

    private fun seedUsers(faculties: List<Faculty>, skills: List<Skill>) {
        val applicantUser = userRepository.save(
            User(
                id = APPLICANT_ID,
                email = "ivan.student@university.ru",
                passwordHash = "demo",
                role = Role.APPLICANT,
            )
        )

        val applicantProfile = ApplicantProfile(
            user = applicantUser,
            firstName = "Иван",
            lastName = "Петров",
            title = "Junior Java Developer",
            salary = 80000,
        ).apply { this.skills.addAll(skills.take(3)) }
        applicantRepository.save(applicantProfile)

        val employerUser = userRepository.save(
            User(
                id = EMPLOYER_ID,
                email = "hr@techcorp.ru",
                passwordHash = "demo",
                role = Role.EMPLOYER,
            )
        )

        val employerProfile = EmployerProfile(
            user = employerUser,
            companyName = "TechCorp",
            description = "IT-компания, разрабатывающая решения для образования и финтеха.",
        )
        employerRepository.save(employerProfile)
    }

    private fun seedVacancies(faculties: List<Faculty>) {
        val employer = EmployerProfile(id = EMPLOYER_ID)
        val vacancies = listOf(
            Vacancy(
                employer = employer,
                title = "Java-разработчик (стажёр)",
                description = """
                    Ищем студента 3–4 курса для стажировки в команде backend.
                    
                    Чем предстоит заниматься:
                    • Разработка REST API на Spring Boot
                    • Написание unit-тестов
                    • Code review с ментором
                    
                    Требования: Java/Kotlin, основы SQL, желание учиться.
                """.trimIndent(),
                salary = 60000,
                forStudents = true,
                targetCourse = 3,
                faculty = faculties[0],
            ),
            Vacancy(
                employer = employer,
                title = "Аналитик данных",
                description = """
                    Стажировка для студентов экономического факультета.
                    Работа с Excel, SQL, базовыми метриками продукта.
                    Гибкий график, совмещение с учёбой.
                """.trimIndent(),
                salary = 45000,
                forStudents = true,
                targetCourse = 2,
                faculty = faculties[1],
            ),
            Vacancy(
                employer = employer,
                title = "Frontend-разработчик React",
                description = """
                    Разработка интерфейсов личного кабинета студента.
                    Стек: React, TypeScript, REST API.
                    Подходит студентам всех курсов с опытом в JS.
                """.trimIndent(),
                salary = 70000,
                forStudents = true,
                targetCourse = null,
                faculty = faculties[0],
            ),
            Vacancy(
                employer = employer,
                title = "Юридический консультант (part-time)",
                description = """
                    Помощь юридическому отделу: проверка договоров, research.
                    20 часов в неделю, удалённо.
                """.trimIndent(),
                salary = 35000,
                forStudents = true,
                targetCourse = 4,
                faculty = faculties[2],
            ),
            Vacancy(
                employer = employer,
                title = "Middle Kotlin Developer",
                description = """
                    Полная занятость. Опыт от 2 лет.
                    Микросервисы, PostgreSQL, Kafka.
                """.trimIndent(),
                salary = 180000,
                forStudents = false,
                targetCourse = null,
                faculty = null,
            ),
        )
        vacancyRepository.saveAll(vacancies)
    }

    companion object {
        val APPLICANT_ID: UUID = UUID.fromString("11111111-1111-1111-1111-111111111111")
        val EMPLOYER_ID: UUID = UUID.fromString("22222222-2222-2222-2222-222222222222")
    }
}
