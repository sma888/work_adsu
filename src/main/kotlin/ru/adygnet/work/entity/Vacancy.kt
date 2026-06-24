package ru.adygnet.work.entity

import com.fasterxml.jackson.annotation.JsonIgnore
import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "vacancies")
class Vacancy(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    // Оставляем FetchType.EAGER, чтобы работодатель подтягивался сразу
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employer_id", nullable = false)
    var employer: EmployerProfile? = null,

    @Column(nullable = false)
    var title: String = "",

    @Column(columnDefinition = "TEXT", nullable = false)
    var description: String = "",

    var salary: Int? = null,

    @Column(name = "for_students")
    var forStudents: Boolean = true,

    @Column(name = "target_course")
    var targetCourse: Int? = null,

    // Факультет подтягивается сразу
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "faculty_id")
    var faculty: Faculty? = null,

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
)