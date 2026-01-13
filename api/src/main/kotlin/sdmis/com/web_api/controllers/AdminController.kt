package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import org.springframework.security.core.Authentication
import org.springframework.security.oauth2.jwt.Jwt
import sdmis.com.web_api.services.KeycloakAdminService
import sdmis.com.web_api.services.KeycloakUser
import sdmis.com.web_api.services.ProfilePictureService
import sdmis.com.web_api.repositories.FirefighterRepository
import sdmis.com.web_api.repositories.BarracksRepository
import sdmis.com.web_api.repositories.VehicleRepository
import sdmis.com.web_api.models.Firefighter
import jakarta.validation.Valid
import jakarta.validation.constraints.*

/**
 * Response DTO for user with barracks and vehicle information
 */
data class UserWithBarracksResponse(
    val id: String,
    val username: String,
    val email: String?,
    val firstName: String?,
    val lastName: String?,
    val enabled: Boolean,
    val roles: List<String>,
    val createdTimestamp: Long?,
    val profilePictureUrl: String?,
    val barracks: Map<String, Any?>?,
    val vehicle: Map<String, Any?>?
)

/**
 * Request DTO for updating user role
 */
data class UpdateUserRoleRequest(
    @field:NotBlank(message = "Role is required")
    @field:Pattern(regexp = "^(USER|OPERATOR|ADMIN)$", message = "Role must be USER, OPERATOR, or ADMIN")
    val role: String
)

/**
 * Request DTO for assigning barracks to a user
 */
data class AssignBarracksRequest(
    val barracksId: Int?
)

/**
 * Request DTO for assigning vehicle to a user
 */
data class AssignVehicleRequest(
    val vehicleId: Int?
)

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(
    origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"],
    allowCredentials = "true"
)
@org.springframework.validation.annotation.Validated
class AdminController(
    private val keycloakAdminService: KeycloakAdminService,
    private val profilePictureService: ProfilePictureService,
    private val firefighterRepository: FirefighterRepository,
    private val barracksRepository: BarracksRepository,
    private val vehicleRepository: VehicleRepository
) {

    /**
     * Check if the current user has admin role
     */
    private fun isAdmin(authentication: Authentication): Boolean {
        val jwt = authentication.principal as Jwt
        
        // Check client roles in resource_access
        val resourceAccess = jwt.claims["resource_access"] as? Map<*, *>
        val clientAccess = resourceAccess?.get("sdmis-frontend") as? Map<*, *>
        val clientRoles = (clientAccess?.get("roles") as? Collection<*>)
            ?.filterIsInstance<String>() ?: emptyList()
        
        // Check realm roles
        val realmAccess = jwt.claims["realm_access"] as? Map<*, *>
        val realmRoles = (realmAccess?.get("roles") as? Collection<*>)
            ?.filterIsInstance<String>() ?: emptyList()
        
        // Check Spring Security authorities
        val authorities = authentication.authorities.map { it.authority }
        
        // Accept ADMIN, FRONT_ADMIN, or ROLE_FRONT_ADMIN
        val allRoles = clientRoles + realmRoles + authorities
        return allRoles.any { 
            it.equals("ADMIN", ignoreCase = true) || 
            it.equals("FRONT_ADMIN", ignoreCase = true) ||
            it.equals("ROLE_FRONT_ADMIN", ignoreCase = true)
        }
    }

    /**
     * Get all users with their barracks information
     */
    @GetMapping("/users")
    fun getAllUsers(authentication: Authentication): ResponseEntity<List<UserWithBarracksResponse>> {
        // Check admin role
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build()
        }

        val keycloakUsers = keycloakAdminService.getAllUsers()
        
        val usersWithBarracks = keycloakUsers.map { user ->
            // Get firefighter record (if exists) to get barracks
            val firefighter = firefighterRepository.findByUsername(user.username)
            
            // Check for profile picture
            val profilePictureUrl = if (profilePictureService.getProfilePictureMetadata(user.username) != null) {
                "/api/user/profile-picture/${user.username}"
            } else {
                null
            }
            
            UserWithBarracksResponse(
                id = user.id,
                username = user.username,
                email = user.email,
                firstName = user.firstName,
                lastName = user.lastName,
                enabled = user.enabled,
                roles = user.roles,
                createdTimestamp = user.createdTimestamp,
                profilePictureUrl = profilePictureUrl,
                barracks = firefighter?.barracks?.let { barracks ->
                    mapOf(
                        "id" to barracks.id,
                        "name" to barracks.name,
                        "latitude" to barracks.latitude,
                        "longitude" to barracks.longitude,
                        "parkingCapacity" to barracks.parkingCapacity
                    )
                },
                vehicle = firefighter?.vehicle?.let { vehicle ->
                    mapOf(
                        "id" to vehicle.id,
                        "licensePlate" to vehicle.licensePlate,
                        "radioName" to vehicle.radioName
                    )
                }
            )
        }
        
        return ResponseEntity.ok(usersWithBarracks)
    }

    /**
     * Update user role
     */
    @PutMapping("/users/{username}/role")
    fun updateUserRole(
        @PathVariable username: String,
        @Valid @RequestBody request: UpdateUserRoleRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, Any>> {
        // Check admin role
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                mapOf("success" to false, "message" to "Admin access required")
            )
        }

        // Prevent self-role change
        val jwt = authentication.principal as Jwt
        val currentUsername = jwt.claims["preferred_username"] as? String ?: ""
        if (currentUsername == username) {
            return ResponseEntity.badRequest().body(
                mapOf("success" to false, "message" to "Cannot change your own role")
            )
        }

        val success = keycloakAdminService.updateUserRole(username, request.role)
        
        // Also update the firefighter record if it exists
        val firefighter = firefighterRepository.findByUsername(username)
        if (firefighter != null) {
            firefighter.role = request.role
            firefighterRepository.save(firefighter)
        }

        return if (success) {
            ResponseEntity.ok(mapOf(
                "success" to true,
                "message" to "Role updated successfully",
                "newRole" to request.role
            ))
        } else {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf(
                "success" to false,
                "message" to "Failed to update role"
            ))
        }
    }

    /**
     * Assign barracks to a user
     */
    @PutMapping("/users/{username}/barracks")
    fun assignBarracks(
        @PathVariable username: String,
        @Valid @RequestBody request: AssignBarracksRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, Any>> {
        // Check admin role
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                mapOf("success" to false, "message" to "Admin access required")
            )
        }

        // Get or create firefighter record
        var firefighter = firefighterRepository.findByUsername(username)
        
        if (firefighter == null) {
            // Create new firefighter record linked to Keycloak user
            val keycloakUser = keycloakAdminService.getUserByUsername(username)
            if (keycloakUser == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    mapOf("success" to false, "message" to "User not found")
                )
            }
            
            firefighter = Firefighter(
                username = username,
                firstName = keycloakUser.firstName,
                surname = keycloakUser.lastName,
                role = "USER"
            )
        }
        
        // Update barracks
        if (request.barracksId != null) {
            val barracks = barracksRepository.findById(request.barracksId).orElse(null)
            if (barracks == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    mapOf("success" to false, "message" to "Barracks not found")
                )
            }
            firefighter.barracks = barracks
        } else {
            firefighter.barracks = null
        }
        
        val savedFirefighter = firefighterRepository.save(firefighter)
        
        return ResponseEntity.ok(mapOf(
            "success" to true,
            "message" to "Barracks assigned successfully",
            "barracks" to (savedFirefighter.barracks?.let { barracks ->
                mapOf(
                    "id" to barracks.id,
                    "name" to barracks.name
                )
            } ?: emptyMap<String, Any>())
        ))
    }

    /**
     * Assign vehicle to a user
     */
    @PutMapping("/users/{username}/vehicle")
    fun assignVehicle(
        @PathVariable username: String,
        @Valid @RequestBody request: AssignVehicleRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, Any>> {
        // Check admin role
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                mapOf("success" to false, "message" to "Admin access required")
            )
        }

        // Get or create firefighter record
        var firefighter = firefighterRepository.findByUsername(username)
        
        if (firefighter == null) {
            // Create new firefighter record linked to Keycloak user
            val keycloakUser = keycloakAdminService.getUserByUsername(username)
            if (keycloakUser == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    mapOf("success" to false, "message" to "User not found")
                )
            }
            
            firefighter = Firefighter(
                username = username,
                firstName = keycloakUser.firstName,
                surname = keycloakUser.lastName,
                role = "USER"
            )
        }
        
        // Update vehicle
        if (request.vehicleId != null) {
            val vehicle = vehicleRepository.findById(request.vehicleId).orElse(null)
            if (vehicle == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    mapOf("success" to false, "message" to "Vehicle not found")
                )
            }
            firefighter.vehicle = vehicle
        } else {
            firefighter.vehicle = null
        }
        
        val savedFirefighter = firefighterRepository.save(firefighter)
        
        return ResponseEntity.ok(mapOf(
            "success" to true,
            "message" to "Vehicle assigned successfully",
            "vehicle" to (savedFirefighter.vehicle?.let { vehicle ->
                mapOf(
                    "id" to vehicle.id,
                    "licensePlate" to vehicle.licensePlate
                )
            } ?: emptyMap<String, Any>())
        ))
    }

    /**
     * Get profile picture for any user (admin only)
     */
    @GetMapping("/users/{username}/profile-picture")
    fun getUserProfilePicture(
        @PathVariable username: String,
        authentication: Authentication
    ): ResponseEntity<*> {
        // Check admin role
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                mapOf("message" to "Admin access required")
            )
        }

        return try {
            val profilePicture = profilePictureService.getProfilePictureMetadata(username)
                ?: return ResponseEntity.notFound().build<Any>()

            val (_, inputStream) = profilePictureService.getProfilePictureFile(profilePicture.gridFsId)
                ?: return ResponseEntity.notFound().build<Any>()

            ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(profilePicture.contentType))
                .contentLength(profilePicture.size)
                .header("Content-Disposition", "inline; filename=\"${profilePicture.filename}\"")
                .body(org.springframework.core.io.InputStreamResource(inputStream))
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build<Any>()
        }
    }
}
