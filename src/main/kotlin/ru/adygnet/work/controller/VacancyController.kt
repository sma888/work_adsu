package ru.adygnet.work.controller

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import ru.adygnet.work.entity.Vacancy
import ru.adygnet.work.service.VacancyService
import java.util.*

@RestController
@RequestMapping("/api/vacancies")
class VacancyController(private val vacancyService: VacancyService) {

    // GET-запрос: http://localhost:5555/api/vacancies
    @GetMapping
    fun getVacancies(
        @RequestParam(required = false) forStudents: Boolean?,
        @RequestParam(required = false) targetCourse: Int?,
        @RequestParam(required = false) facultyId: Int?, // Изменили с facultyRestriction: String? на facultyId: Int?
        @RequestParam(required = false) salary: Int?
    ): List<Vacancy> {
        // Делегация логики в сервис
        return vacancyService.getVacancies(forStudents, targetCourse, facultyId, salary)
    }

    @GetMapping("/{id}")
    fun getVacancyById(@PathVariable id: UUID): ResponseEntity<Vacancy> {
        // Явно вызываем метод сервиса
        val vacancyOptional = vacancyService.getVacancyById(id)

        // Используем стандартный подход Kotlin для обработки Optional
        return if (vacancyOptional.isPresent) {
            ResponseEntity.ok(vacancyOptional.get())
        } else {
            ResponseEntity.notFound().build()
        }
    }

    // POST-запрос для добавления новой вакансии
    @PostMapping
    fun createVacancy(@RequestBody vacancy: Vacancy): Vacancy {
        return vacancyService.createVacancy(vacancy)
    }

    @PutMapping("/{id}")
    fun updateVacancy(@PathVariable id: UUID, @RequestBody vacancy: Vacancy): Vacancy {
        return vacancyService.updateVacancy(id, vacancy)
    }

    // Удаление вакансии: DELETE http://localhost:5555/api/vacancies/{id}
    @DeleteMapping("/{id}")
    fun deleteVacancy(@PathVariable id: UUID): String {
        vacancyService.deleteVacancy(id)
        return "Вакансия с ID $id успешно удалена!"
    }
}