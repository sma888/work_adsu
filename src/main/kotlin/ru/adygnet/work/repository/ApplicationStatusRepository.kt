package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.ApplicationStatus
import java.util.Optional

@Repository
interface ApplicationStatusRepository : JpaRepository<ApplicationStatus, Int> {
    // Метод, чтобы легко находить статус по коду ('SENT', 'ACCEPTED' и т.д.)
    fun findByCode(code: String): Optional<ApplicationStatus>
}