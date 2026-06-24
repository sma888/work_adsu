package ru.adygnet.work.entity

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "chats", uniqueConstraints = [
    UniqueConstraint(columnNames = ["applicant_id", "employer_id"])
])
class Chat(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    // Ссылка на студента (используем твою сущность профиля соискателя)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "applicant_id", nullable = false)
    var applicant: ApplicantProfile? = null,

    // Ссылка на работодателя
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employer_id", nullable = false)
    var employer: EmployerProfile? = null,

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
)