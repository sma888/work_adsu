package ru.adygnet.work.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import ru.adygnet.work.entity.Skill

@Repository
interface SkillRepository : JpaRepository<Skill, Int>
