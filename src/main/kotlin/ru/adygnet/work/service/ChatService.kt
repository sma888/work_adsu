package ru.adygnet.work.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import ru.adygnet.work.entity.Chat
import ru.adygnet.work.entity.Message
import ru.adygnet.work.repository.ChatRepository
import ru.adygnet.work.repository.MessageRepository
import java.util.UUID

@Service
class ChatService(
    private val chatRepository: ChatRepository,
    private val messageRepository: MessageRepository
) {

    // 1. Создать чат (или вернуть существующий)
    fun createOrGetChat(applicantId: UUID, employerId: UUID): Chat {
        return chatRepository.findByApplicantIdAndEmployerId(applicantId, employerId)
            .orElseGet {
                val newChat = Chat().apply {
                    this.applicant = ru.adygnet.work.entity.ApplicantProfile(id = applicantId)
                    this.employer = ru.adygnet.work.entity.EmployerProfile(id = employerId)
                }
                chatRepository.save(newChat)
            }
    }

    // 2. Отправить сообщение
    @Transactional
    fun sendMessage(chatId: UUID, senderId: UUID, text: String): Message {
        val chat = chatRepository.findById(chatId)
            .orElseThrow { IllegalArgumentException("Чат с ID $chatId не найден!") }

        val message = Message(
            chat = chat,
            senderId = senderId,
            text = text
        )
        return messageRepository.save(message)
    }

    // 3. Получить историю сообщений чата
    fun getChatHistory(chatId: UUID, readerId: UUID): List<Message> {
        val messages = messageRepository.findByChatIdOrderBySentAtAsc(chatId)
        markChatAsRead(chatId, readerId)
        return messages
    }

    @Transactional
    fun markChatAsRead(chatId: UUID, readerId: UUID) {
        val messages = messageRepository.findByChatIdOrderBySentAtAsc(chatId)
        messages.filter { it.senderId != readerId && !it.isRead }.forEach { it.isRead = true }
        messageRepository.saveAll(messages)
    }

    fun getUnreadCount(userId: UUID, isEmployer: Boolean): Long {
        return messageRepository.findUnreadForUser(userId, isEmployer).size.toLong()
    }

    fun getUnreadMessages(userId: UUID, isEmployer: Boolean): List<Message> {
        return messageRepository.findUnreadForUser(userId, isEmployer)
    }

    // 4. Список чатов пользователя (студента или компании)
    fun getUserChats(userId: UUID, isEmployer: Boolean): List<Chat> {
        return if (isEmployer) {
            chatRepository.findByEmployerId(userId)
        } else {
            chatRepository.findByApplicantId(userId)
        }
    }
}