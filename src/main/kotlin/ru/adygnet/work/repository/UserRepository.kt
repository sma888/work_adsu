package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.User
import java.util.UUID

@Repository
interface UserRepository : JpaRepository<User, UUID>
