package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.ApplicantProfile
import java.util.UUID

@Repository
interface ApplicantRepository : JpaRepository<ApplicantProfile, UUID> {
    // JpaRepository уже содержит метод findById
}