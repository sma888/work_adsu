package ru.adygnet.work.entity

import com.fasterxml.jackson.annotation.JsonIgnore
import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import jakarta.persistence.*
import java.util.UUID

@Entity
@Table(name = "employer_profiles")
class EmployerProfile(
    @Id
    @Column(name = "user_id", columnDefinition = "uuid") // Явно указываем тип для PostgreSQL [cite: 259]
    var id: UUID? = null,

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    @JsonIgnore // <-- Перекрываем Jackson доступ к этому полю, чтобы он не дергал закрытую сессию БД [cite: 197]
    var user: User? = null,

    @Column(name = "company_name", nullable = false)
    var companyName: String = "",

    @Column(columnDefinition = "TEXT")
    var description: String? = null
)