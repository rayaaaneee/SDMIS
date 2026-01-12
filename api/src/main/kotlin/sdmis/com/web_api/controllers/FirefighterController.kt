package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.Firefighter
import sdmis.com.web_api.repositories.FirefighterRepository
import sdmis.com.web_api.repositories.BarracksRepository
import jakarta.validation.Valid
import jakarta.validation.constraints.*

data class CreateFirefighterDto(
    @field:NotBlank(message = "Username is required")
    @field:Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    @field:Pattern(regexp = "^[a-zA-Z0-9_-]+$", message = "Username must contain only letters, numbers, underscores, and hyphens")
    val username: String,
    
    @field:Size(min = 1, max = 50, message = "First name must be between 1 and 50 characters")
    val firstName: String?,
    
    @field:Size(min = 1, max = 50, message = "Last name must be between 1 and 50 characters")
    val surname: String?,
    
    @field:Positive(message = "Barracks ID must be positive")
    val barracksId: Int?,
    
    @field:Pattern(regexp = "^(FIREFIGHTER|ADMIN|OFFICER)$", message = "Role must be FIREFIGHTER, ADMIN, or OFFICER")
    val role: String = "FIREFIGHTER"
)

data class UpdateFirefighterDto(
    @field:Size(min = 1, max = 50, message = "First name must be between 1 and 50 characters")
    val firstName: String?,
    
    @field:Size(min = 1, max = 50, message = "Last name must be between 1 and 50 characters")
    val surname: String?,
    
    @field:Positive(message = "Barracks ID must be positive")
    val barracksId: Int?
)

@RestController
@RequestMapping("/api/firefighters")
@CrossOrigin(
    origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"],
    allowCredentials = "true"
)
@org.springframework.validation.annotation.Validated
class FirefighterController(
    private val firefighterRepo: FirefighterRepository,
    private val barracksRepo: BarracksRepository
) {

    @GetMapping
    fun getAllFirefighters(): List<Map<String, Any?>> {
        val firefighters = firefighterRepo.findAll()
        
        return firefighters.map { firefighter ->
            mapOf(
                "id" to firefighter.id,
                "username" to firefighter.username,
                "firstName" to firefighter.firstName,
                "surname" to firefighter.surname,
                "role" to firefighter.role,
                "barracks" to firefighter.barracks?.let { barracks ->
                    mapOf(
                        "id" to barracks.id,
                        "name" to barracks.name,
                        "latitude" to barracks.latitude,
                        "longitude" to barracks.longitude,
                        "parkingCapacity" to barracks.parkingCapacity
                    )
                }
            )
        }
    }

    @GetMapping("/{id}")
    fun getFirefighterById(@PathVariable id: Int): ResponseEntity<Map<String, Any?>> {
        val firefighter = firefighterRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()

        return ResponseEntity.ok(
            mapOf(
                "id" to firefighter.id,
                "username" to firefighter.username,
                "firstName" to firefighter.firstName,
                "surname" to firefighter.surname,
                "role" to firefighter.role,
                "barracks" to firefighter.barracks?.let { barracks ->
                    mapOf(
                        "id" to barracks.id,
                        "name" to barracks.name,
                        "latitude" to barracks.latitude,
                        "longitude" to barracks.longitude,
                        "parkingCapacity" to barracks.parkingCapacity
                    )
                }
            )
        )
    }

    @PostMapping
    fun createFirefighter(@Valid @RequestBody dto: CreateFirefighterDto): ResponseEntity<Any> {
        // Check if username already exists
        if (firefighterRepo.findByUsername(dto.username) != null) {
            return ResponseEntity.badRequest().body("Username already exists")
        }

        val barracks = dto.barracksId?.let { 
            barracksRepo.findById(it).orElse(null)
        }

        val firefighter = Firefighter(
            username = dto.username,
            firstName = dto.firstName,
            surname = dto.surname,
            barracks = barracks,
            role = dto.role
        )

        val saved = firefighterRepo.save(firefighter)
        
        return ResponseEntity.ok(
            mapOf(
                "id" to saved.id,
                "username" to saved.username,
                "firstName" to saved.firstName,
                "surname" to saved.surname,
                "role" to saved.role,
                "barracks" to saved.barracks?.let { b ->
                    mapOf(
                        "id" to b.id,
                        "name" to b.name,
                        "latitude" to b.latitude,
                        "longitude" to b.longitude,
                        "parkingCapacity" to b.parkingCapacity
                    )
                }
            )
        )
    }

    @PutMapping("/{id}")
    fun updateFirefighter(
        @PathVariable id: Int,
        @Valid @RequestBody dto: UpdateFirefighterDto
    ): ResponseEntity<Map<String, Any?>> {
        val firefighter = firefighterRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()

        // Update fields
        dto.firstName?.let { firefighter.firstName = it }
        dto.surname?.let { firefighter.surname = it }
        dto.barracksId?.let { barracksId ->
            firefighter.barracks = barracksRepo.findById(barracksId).orElse(null)
        }

        val updated = firefighterRepo.save(firefighter)

        return ResponseEntity.ok(
            mapOf(
                "id" to updated.id,
                "username" to updated.username,
                "firstName" to updated.firstName,
                "surname" to updated.surname,
                "role" to updated.role,
                "barracks" to updated.barracks?.let { b ->
                    mapOf(
                        "id" to b.id,
                        "name" to b.name,
                        "latitude" to b.latitude,
                        "longitude" to b.longitude,
                        "parkingCapacity" to b.parkingCapacity
                    )
                }
            )
        )
    }

    @DeleteMapping("/{id}")
    fun deleteFirefighter(@PathVariable id: Int): ResponseEntity<Void> {
        return if (firefighterRepo.existsById(id)) {
            try {
                firefighterRepo.deleteById(id)
                ResponseEntity.noContent().build()
            } catch (e: Exception) {
                ResponseEntity.status(HttpStatus.CONFLICT).build()
            }
        } else {
            ResponseEntity.notFound().build()
        }
    }
}
