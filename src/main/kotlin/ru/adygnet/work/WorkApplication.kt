package ru.adygnet.work

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.boot.persistence.autoconfigure.EntityScan

@EntityScan("ru.adygnet.work")
@SpringBootApplication
class WorkApplication

fun main(args: Array<String>) {
	runApplication<WorkApplication>(*args)
}
