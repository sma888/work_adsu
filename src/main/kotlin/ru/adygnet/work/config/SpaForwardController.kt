package ru.adygnet.work.config

import org.springframework.stereotype.Controller
import org.springframework.web.bind.annotation.GetMapping

@Controller
class SpaForwardController {

    @GetMapping(
        value = [
            "/",
            "/vacancy/**",
            "/employer/**",
            "/chats/**",
        ]
    )
    fun forwardSpa(): String = "forward:/index.html"
}
