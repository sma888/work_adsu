package ru.adygnet.work.entity

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "applications", uniqueConstraints = [
    UniqueConstraint(columnNames = ["vacancy_id", "applicant_id"])
])
class Application(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vacancy_id", nullable = false)
    var vacancy: Vacancy? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "applicant_id", nullable = false)
    var applicant: ApplicantProfile? = null,

    @Column(name = "cover_letter", length = 1000)
    var coverLetter: String? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "status_id", nullable = false)
    var status: ApplicationStatus? = null, // Вместо Enum теперь объект-справочник

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
)