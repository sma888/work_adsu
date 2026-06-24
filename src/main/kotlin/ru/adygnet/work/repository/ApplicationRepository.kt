package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import org.springframework.transaction.annotation.Transactional
import ru.adygnet.work.entity.Application
import java.util.UUID

@Repository
interface ApplicationRepository : JpaRepository<Application, UUID> {

    @Query("""
        SELECT a FROM Application a 
        LEFT JOIN FETCH a.applicant 
        LEFT JOIN FETCH a.status 
        LEFT JOIN FETCH a.vacancy v
        LEFT JOIN FETCH v.employer
        LEFT JOIN FETCH v.faculty
        WHERE a.vacancy.id = :vacancyId
    """)
    fun findByVacancyIdWithApplicant(@Param("vacancyId") vacancyId: UUID): List<Application>

    @Query("""
        SELECT a FROM Application a 
        LEFT JOIN FETCH a.applicant
        LEFT JOIN FETCH a.vacancy v
        LEFT JOIN FETCH v.employer
        LEFT JOIN FETCH v.faculty
        LEFT JOIN FETCH a.status 
        WHERE a.applicant.id = :applicantId
        ORDER BY a.createdAt DESC
    """)
    fun findByApplicantIdWithVacancy(@Param("applicantId") applicantId: UUID): List<Application>

    fun existsByVacancyIdAndApplicantId(vacancyId: UUID, applicantId: UUID): Boolean

    fun findByVacancyIdAndApplicantId(vacancyId: UUID, applicantId: UUID): Application?

    @Modifying
    @Transactional
    fun deleteByVacancyId(vacancyId: UUID)
}