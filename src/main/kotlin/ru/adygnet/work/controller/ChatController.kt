package ru.adygnet.work.controller

import org.springframework.web.bind.annotation.*
import ru.adygnet.work.entity.Chat
import ru.adygnet.work.entity.Message
import ru.adygnet.work.service.ChatService
import java.util.UUID

@RestController
@RequestMapping("/api/chats")
class ChatController(private val chatService: ChatService) {

    // Открыть/создать чат между студентом и компанией: POST http://localhost:5555/api/chats/init
    @PostMapping("/init")
    fun initChat(
        @RequestParam applicantId: UUID,
        @RequestParam employerId: UUID
    ): Chat {
        return chatService.createOrGetChat(applicantId, employerId)
    }

    // Отправить сообщение в чат: POST http://localhost:5555/api/chats/{chatId}/messages
    @PostMapping("/{chatId}/messages")
    fun sendMessage(
        @PathVariable chatId: UUID,
        @RequestParam senderId: UUID,
        @RequestBody text: String
    ): Message {
        return chatService.sendMessage(chatId, senderId, text)
    }

    // Получить историю переписки: GET http://localhost:5555/api/chats/{chatId}/messages
    @GetMapping("/{chatId}/messages")
    fun getChatMessages(
        @PathVariable chatId: UUID,
        @RequestParam readerId: UUID,
    ): List<Message> {
        return chatService.getChatHistory(chatId, readerId)
    }

    // Посмотреть список чатов пользователя: GET http://localhost:5555/api/chats/user/{userId}?isEmployer=false
    @GetMapping("/user/{userId}")
    fun getUserChats(
        @PathVariable userId: UUID,
        @RequestParam(defaultValue = "false") isEmployer: Boolean
    ): List<Chat> {
        return chatService.getUserChats(userId, isEmployer)
    }

    @GetMapping("/unread")
    fun getUnreadCount(
        @RequestParam userId: UUID,
        @RequestParam(defaultValue = "false") isEmployer: Boolean,
    ): Map<String, Long> {
        return mapOf("count" to chatService.getUnreadCount(userId, isEmployer))
    }
}