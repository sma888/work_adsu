package ru.adygnet.work.entity

import jakarta.persistence.*

@Entity
@Table(name = "application_statuses")
class ApplicationStatus(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Int? = null,

    @Column(nullable = false, unique = true)
    var code: String = "", // 'SENT', 'ACCEPTED', 'REJECTED'

    @Column(nullable = false)
    var name: String = ""  // 'Отправлено', 'Принято', 'Отказ'
)