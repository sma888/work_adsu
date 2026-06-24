package ru.adygnet.work.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional // Импорт для @Transactional
import ru.adygnet.work.entity.Vacancy
import ru.adygnet.work.repository.VacancyRepository
import ru.adygnet.work.repository.UserRepository
import ru.adygnet.work.repository.ApplicationRepository // Импорт для репозитория откликов
import java.util.Optional
import java.util.UUID

@Service
class VacancyService(
    private val vacancyRepository: VacancyRepository,
    private val userRepository: UserRepository,
    private val applicationRepository: ApplicationRepository // Внедряем репозиторий сюда!
) {



    fun getVacancyById(id: UUID): Optional<Vacancy> {
        return vacancyRepository.findById(id)
    }

    fun getVacancies(
        forStudents: Boolean?,
        targetCourse: Int?,
        facultyId: Int?,
        salary: Int?
    ): List<Vacancy> {
        if (forStudents == null && targetCourse == null && facultyId == null && salary == null) {
            return vacancyRepository.findAll()
        }
        return vacancyRepository.filterVacancies(forStudents, targetCourse, facultyId, salary)
    }



    fun createVacancy(vacancy: Vacancy): Vacancy {
        val employerId = vacancy.employer?.id
            ?: throw IllegalArgumentException("Работодатель (employer) должен быть указан в запросе!")

        val user = userRepository.findById(employerId)
            .orElseThrow { IllegalArgumentException("Пользователь с ID $employerId не найден в базе данных!") }

        return vacancyRepository.save(vacancy)
    }

    fun updateVacancy(id: UUID, updatedVacancy: Vacancy): Vacancy {
        // Находим существующую вакансию или выбрасываем исключение
        val existingVacancy = vacancyRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Вакансия с ID $id не найдена!") }

        // Обновляем только те поля, которые не равны null в объекте запроса
        updatedVacancy.title?.let { existingVacancy.title = it }
        updatedVacancy.description?.let { existingVacancy.description = it }

        // Для чисел и логических типов проверка должна быть чуть иначе,
        // так как 0 или false могут быть валидными значениями
        updatedVacancy.salary?.let { existingVacancy.salary = it }

        // Если forStudents может быть null в запросе, используем проверку:
        updatedVacancy.forStudents?.let { existingVacancy.forStudents = it }

        updatedVacancy.targetCourse?.let { existingVacancy.targetCourse = it }

        // Обновление связи (факультета)
        if (updatedVacancy.faculty != null) {
            existingVacancy.faculty = updatedVacancy.faculty
        }

        return vacancyRepository.save(existingVacancy)
    }



    @Transactional
    fun deleteVacancy(id: UUID) {
        if (!vacancyRepository.existsById(id)) {
            throw IllegalArgumentException("Вакансия с ID $id не найдена, нечего удалять!")
        }

        // Теперь эта переменная доступна, так как она внедрена в конструкторе выше
        applicationRepository.deleteByVacancyId(id)

        vacancyRepository.deleteById(id)
    }
}