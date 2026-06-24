package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.Vacancy
import java.util.UUID

@Repository
interface VacancyRepository : JpaRepository<Vacancy, UUID> {

    @Query("""
        SELECT v FROM Vacancy v 
        WHERE (:forStudents IS NULL OR v.forStudents = :forStudents)
          AND (:targetCourse IS NULL OR v.targetCourse = :targetCourse)
          AND (:facultyId IS NULL OR v.faculty.id = :facultyId)
          AND (:salary IS NULL OR v.salary >= :salary)
    """)
    fun filterVacancies(
        @Param("forStudents") forStudents: Boolean?,
        @Param("targetCourse") targetCourse: Int?,
        @Param("facultyId") facultyId: Int?, // Изменили тип и название параметра
        @Param("salary") salary: Int?
    ): List<Vacancy>
}