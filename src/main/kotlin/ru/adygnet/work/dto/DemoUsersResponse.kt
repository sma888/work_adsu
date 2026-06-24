package ru.adygnet.work.dto

import java.util.UUID

data class DemoUserDto(
    val id: UUID,
    val email: String,
    val role: String,
    val displayName: String,
)

data class DemoUsersResponse(
    val applicant: DemoUserDto,
    val employer: DemoUserDto,
)
