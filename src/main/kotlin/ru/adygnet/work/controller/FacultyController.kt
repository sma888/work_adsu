package ru.adygnet.work.controller

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import ru.adygnet.work.entity.Faculty
import ru.adygnet.work.repository.FacultyRepository

@RestController
@RequestMapping("/api/faculties")
class FacultyController(private val facultyRepository: FacultyRepository) {

    @GetMapping
    fun getAll(): List<Faculty> = facultyRepository.findAll()
}
