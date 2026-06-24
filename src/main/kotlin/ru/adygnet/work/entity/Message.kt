package ru.adygnet.work.entity

import com.fasterxml.jackson.annotation.JsonIgnore
import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "messages")
class Message(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    // К какому чату относится сообщение
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chat_id", nullable = false)
    @JsonIgnore
    var chat: Chat? = null,

    // ID пользователя (User), который написал сообщение (хоть студент, хоть компания)
    @Column(name = "sender_id", nullable = false)
    var senderId: UUID? = null,

    @Column(columnDefinition = "TEXT", nullable = false)
    var text: String = "",

    @Column(name = "sent_at", nullable = false)
    val sentAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "is_read", nullable = false)
    var isRead: Boolean = false,
)