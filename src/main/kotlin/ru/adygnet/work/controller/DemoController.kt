package ru.adygnet.work.controller

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import ru.adygnet.work.config.DemoDataLoader
import ru.adygnet.work.dto.DemoUserDto
import ru.adygnet.work.dto.DemoUsersResponse

@RestController
@RequestMapping("/api/demo")
class DemoController {

    @GetMapping("/users")
    fun getDemoUsers(): DemoUsersResponse = DemoUsersResponse(
        applicant = DemoUserDto(
            id = DemoDataLoader.APPLICANT_ID,
            email = "ivan.student@university.ru",
            role = "APPLICANT",
            displayName = "Иван Петров",
        ),
        employer = DemoUserDto(
            id = DemoDataLoader.EMPLOYER_ID,
            email = "hr@techcorp.ru",
            role = "EMPLOYER",
            displayName = "TechCorp",
        ),
    )
}
