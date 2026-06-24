package ru.adygnet.work.entity

import jakarta.persistence.*

@Entity
@Table(name = "skills")
class Skill(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Int? = null,

    @Column(nullable = false, unique = true)
    var name: String = "" // 'Java', 'Kotlin', 'SQL'
)