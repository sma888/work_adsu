package ru.adygnet.work.controller

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import ru.adygnet.work.entity.Application
import ru.adygnet.work.service.ApplicationService
import java.util.UUID

@RestController
@RequestMapping("/api/applications")
class ApplicationController(private val applicationService: ApplicationService) {

    // Студент делает отклик: POST http://localhost:5555/api/applications
    @PostMapping
    fun createApplication(@RequestBody application: Application): ResponseEntity<Map<String, String>> {
        val savedApp = applicationService.createApplication(application)
        return ResponseEntity.ok(mapOf("message" to "Отклик успешно создан", "id" to savedApp.id.toString()))
    }

    // Работодатель смотрит отклики: GET http://localhost:5555/api/applications/vacancy/{vacancyId}
    @GetMapping("/vacancy/{vacancyId}")
    fun getApplicationsByVacancy(@PathVariable vacancyId: UUID): List<Application> {
        return applicationService.getApplicationsByVacancy(vacancyId)
    }

    @GetMapping("/applicant/{applicantId}")
    fun getApplicationsByApplicant(@PathVariable applicantId: UUID): List<Application> {
        return applicationService.getApplicationsByApplicant(applicantId)
    }

    @GetMapping("/check")
    fun hasApplied(
        @RequestParam vacancyId: UUID,
        @RequestParam applicantId: UUID,
    ): Map<String, Boolean> {
        return mapOf("applied" to applicationService.hasApplied(vacancyId, applicantId))
    }

    // Изменение статуса: PATCH http://localhost:5555/api/applications/{id}/status?code=ACCEPTED
    @PatchMapping("/{id}/status")
    fun updateStatus(
        @PathVariable id: UUID,
        @RequestParam code: String // Передаем коды 'ACCEPTED' или 'REJECTED'
    ): Application {
        return applicationService.updateApplicationStatus(id, code)
    }
}