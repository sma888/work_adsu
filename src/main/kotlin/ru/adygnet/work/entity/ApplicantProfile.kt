package ru.adygnet.work.entity

import jakarta.persistence.*
import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import java.util.UUID

@Entity
@Table(name = "applicant_profiles")
class ApplicantProfile(
    @Id
    @Column(name = "user_id", columnDefinition = "uuid") // Явно указываем тип для PostgreSQL
    var id: UUID? = null,

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties("passwordHash", "hibernateLazyInitializer", "handler")
    var user: User? = null,

    @Column(name = "first_name", nullable = false)
    var firstName: String = "",

    @Column(name = "last_name", nullable = false)
    var lastName: String = "",

    var salary: Int? = null,

    var title: String? = null,

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "applicant_skills",
        joinColumns = [JoinColumn(name = "applicant_id")],
        inverseJoinColumns = [JoinColumn(name = "skill_id")]
    )
    var skills: MutableSet<Skill> = mutableSetOf()
)