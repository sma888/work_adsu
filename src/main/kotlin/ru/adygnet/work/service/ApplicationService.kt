package ru.adygnet.work.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import ru.adygnet.work.entity.Application
import ru.adygnet.work.repository.ApplicationRepository
import ru.adygnet.work.repository.ApplicationStatusRepository
import ru.adygnet.work.repository.VacancyRepository
import ru.adygnet.work.repository.ApplicantRepository // Убедись, что этот репозиторий существует
import java.util.UUID

@Service
class ApplicationService(
    private val applicationRepository: ApplicationRepository,
    private val applicationStatusRepository: ApplicationStatusRepository,
    private val vacancyRepository: VacancyRepository,
    private val applicantRepository: ApplicantRepository
) {

    @Transactional
    fun createApplication(application: Application): Application {
        val vacancyId = application.vacancy?.id
            ?: throw IllegalArgumentException("ID вакансии не может быть пустым!")
        val applicantId = application.applicant?.id
            ?: throw IllegalArgumentException("ID соискателя не может быть пустым!")

        // ПРОВЕРКА: Если отклик уже есть — выбрасываем ошибку
        if (applicationRepository.existsByVacancyIdAndApplicantId(vacancyId, applicantId)) {
            throw IllegalStateException("Вы уже откликнулись на эту вакансию!")
        }

        // Загрузка управляемых сущностей
        val managedVacancy = vacancyRepository.findById(vacancyId)
            .orElseThrow { IllegalArgumentException("Вакансия не найдена") }

        val managedApplicant = applicantRepository.findById(applicantId)
            .orElseThrow { IllegalArgumentException("Соискатель не найден") }

        val defaultStatus = applicationStatusRepository.findByCode("SENT")
            .orElseThrow { IllegalStateException("Статус 'SENT' не найден") }

        application.vacancy = managedVacancy
        application.applicant = managedApplicant
        application.status = defaultStatus

        return applicationRepository.save(application)
    }

    fun getApplicationsByVacancy(vacancyId: UUID): List<Application> {
        return applicationRepository.findByVacancyIdWithApplicant(vacancyId)
    }

    fun getApplicationsByApplicant(applicantId: UUID): List<Application> {
        return applicationRepository.findByApplicantIdWithVacancy(applicantId)
    }

    fun hasApplied(vacancyId: UUID, applicantId: UUID): Boolean {
        return applicationRepository.existsByVacancyIdAndApplicantId(vacancyId, applicantId)
    }

    @Transactional
    fun updateApplicationStatus(applicationId: UUID, statusCode: String): Application {
        val application = applicationRepository.findById(applicationId)
            .orElseThrow { IllegalArgumentException("Отклик не найден!") }

        val newStatus = applicationStatusRepository.findByCode(statusCode)
            .orElseThrow { IllegalArgumentException("Статус не найден!") }

        application.status = newStatus
        return applicationRepository.save(application)
    }
}