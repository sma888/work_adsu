package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.Message
import java.util.UUID

@Repository
interface MessageRepository : JpaRepository<Message, UUID> {
    // Вытащить историю сообщений конкретного чата, сортируя от старых к новым
    fun findByChatIdOrderBySentAtAsc(chatId: UUID): List<Message>

    @Query("""
        SELECT COUNT(m) FROM Message m
        WHERE m.chat.id = :chatId AND m.senderId <> :userId AND m.isRead = false
    """)
    fun countUnreadInChat(@Param("chatId") chatId: UUID, @Param("userId") userId: UUID): Long

    @Query("""
        SELECT m FROM Message m
        WHERE m.senderId <> :userId AND m.isRead = false
        AND ((:isEmployer = false AND m.chat.applicant.id = :userId)
          OR (:isEmployer = true AND m.chat.employer.id = :userId))
    """)
    fun findUnreadForUser(@Param("userId") userId: UUID, @Param("isEmployer") isEmployer: Boolean): List<Message>
}