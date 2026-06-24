package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.Chat
import java.util.Optional
import java.util.UUID

@Repository
interface ChatRepository : JpaRepository<Chat, UUID> {
    // Найти существующий чат между конкретным студентом и компанией
    fun findByApplicantIdAndEmployerId(applicantId: UUID, employerId: UUID): Optional<Chat>

    // Посмотреть список всех чатов для конкретного студента
    fun findByApplicantId(applicantId: UUID): List<Chat>

    // Посмотреть список всех чатов для конкретного работодателя
    fun findByEmployerId(employerId: UUID): List<Chat>
}