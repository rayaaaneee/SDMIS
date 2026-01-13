package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.security.core.Authentication
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.http.MediaType
import org.springframework.validation.annotation.Validated
import org.springframework.core.io.InputStreamResource
import org.springframework.beans.factory.annotation.Autowired
import sdmis.com.web_api.services.KeycloakAdminService
import sdmis.com.web_api.services.ProfilePictureService
import sdmis.com.web_api.services.TotpService
import sdmis.com.web_api.services.RecoveryCodeService
import sdmis.com.web_api.repositories.FirefighterRepository
import sdmis.com.web_api.repositories.BarracksRepository
import sdmis.com.web_api.repositories.VehicleRepository
import sdmis.com.web_api.models.Firefighter
import jakarta.validation.Valid
import jakarta.validation.constraints.*

data class UserProfileResponse(
    val username: String,
    val email: String?,
    val name: String?,
    val firstName: String?,
    val lastName: String?,
    val profilePictureUrl: String?,
    val roles: List<String>,
    val createdAt: Long?
)

data class UpdateProfileRequest(
    @field:Size(min = 1, max = 50, message = "First name must be between 1 and 50 characters")
    val firstName: String?,
    
    @field:Size(min = 1, max = 50, message = "Last name must be between 1 and 50 characters")
    val lastName: String?,
    
    @field:Email(message = "Email must be valid")
    @field:Size(max = 100, message = "Email must not exceed 100 characters")
    val email: String?
)

data class ChangePasswordRequest(
    @field:NotBlank(message = "Current password is required")
    @field:Size(min = 1, max = 100, message = "Current password must be between 1 and 100 characters")
    val currentPassword: String,
    
    @field:NotBlank(message = "New password is required")
    @field:Size(min = 1, max = 100, message = "New password must be between 1 and 100 characters")
    val newPassword: String
)

data class Enable2FAResponse(
    val qrCode: String,
    val secret: String,
    val message: String
)

data class Verify2FARequest(
    @field:NotBlank(message = "Verification code is required")
    @field:Pattern(regexp = "^[0-9]{6}$", message = "Verification code must be exactly 6 digits")
    val code: String
)

data class UpdateBarracksRequest(
    val barracksId: Int?
)

data class BarracksResponse(
    val id: Int,
    val name: String
)

data class UpdateVehicleRequest(
    val vehicleId: Int?
)

data class VehicleResponse(
    val id: Int,
    val licensePlate: String?
)

@RestController
@RequestMapping("/api/user")
@CrossOrigin(originPatterns = ["*"], allowCredentials = "true")
@Validated
class UserController(
    private val keycloakAdminService: KeycloakAdminService,
    @Autowired(required = false)
    private val profilePictureService: ProfilePictureService?,
    private val totpService: TotpService,
    private val recoveryCodeService: RecoveryCodeService,
    private val firefighterRepository: FirefighterRepository,
    private val barracksRepository: BarracksRepository,
    private val vehicleRepository: VehicleRepository
) {

    @GetMapping("/profile")
    fun getUserProfile(authentication: Authentication): UserProfileResponse {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""
        
        // Check if user has a profile picture (only if MongoDB is available)
        val profilePictureUrl = if (profilePictureService != null && profilePictureService.getProfilePictureMetadata(username) != null) {
            "/api/user/profile-picture/$username"
        } else {
            null
        }

        // Extract roles from resource_access (client roles)
        val resourceAccess = jwt.claims["resource_access"] as? Map<*, *>
        val clientAccess = resourceAccess?.get("sdmis-frontend") as? Map<*, *>
        val clientRoles = (clientAccess?.get("roles") as? Collection<*>)
            ?.filterIsInstance<String>() ?: emptyList()
        
        // Get account creation time from auth_time or iat claim
        val createdAt = jwt.claims["auth_time"] as? Long

        return UserProfileResponse(
            username = username,
            email = jwt.claims["email"] as? String,
            name = jwt.claims["name"] as? String,
            firstName = jwt.claims["given_name"] as? String,
            lastName = jwt.claims["family_name"] as? String,
            profilePictureUrl = profilePictureUrl,
            roles = clientRoles,
            createdAt = createdAt
        )
    }

    @PutMapping("/profile")
    fun updateUserProfile(
        @Valid @RequestBody request: UpdateProfileRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, String>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        val success = keycloakAdminService.updateUserProfile(
            username = username,
            email = request.email,
            firstName = request.firstName,
            lastName = request.lastName
        )

        return if (success) {
            ResponseEntity.ok(mapOf(
                "message" to "Profile updated successfully."
            ))
        } else {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf(
                "message" to "Failed to update profile. Please try again later."
            ))
        }
    }

    @PostMapping("/change-password")
    fun changePassword(
        @Valid @RequestBody request: ChangePasswordRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, String>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        // Verify current password
        val isCurrentPasswordValid = keycloakAdminService.verifyPassword(username, request.currentPassword)
        if (!isCurrentPasswordValid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapOf(
                "message" to "Current password is incorrect"
            ))
        }

        // Update to new password
        val success = keycloakAdminService.changePassword(username, request.newPassword)

        return if (success) {
            ResponseEntity.ok(mapOf(
                "message" to "Password changed successfully"
            ))
        } else {
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf(
                "message" to "Failed to change password. Please try again later."
            ))
        }
    }

    @PostMapping("/2fa/enable")
    fun enable2FA(authentication: Authentication): ResponseEntity<Any> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""
        
        println("🔐 2FA Enable request for user: $username")

        // Check if 2FA is already enabled
        if (keycloakAdminService.is2FAEnabled(username)) {
            return ResponseEntity.badRequest().body(mapOf(
                "message" to "Two-factor authentication is already enabled"
            ))
        }

        // Generate new TOTP secret
        val secret = totpService.generateSecret()
        println("🔐 Generated secret for $username: ${secret.take(4)}...")
        
        // Generate QR code as data URL (base64 PNG image)
        val qrCodeDataUrl = totpService.generateQrCodeDataUrl(username, secret)
        
        // Store the pending secret in Keycloak user attributes (for verification step)
        val stored = keycloakAdminService.storePendingTotpSecret(username, secret)
        println("🔐 Secret storage result for $username: $stored")
        
        if (!stored) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf(
                "message" to "Failed to initialize 2FA setup. Please try again."
            ))
        }
        
        // Verify the secret was actually stored
        val verifyStored = keycloakAdminService.getPendingTotpSecret(username)
        println("🔐 Verification of stored secret: ${if (verifyStored != null) "SUCCESS" else "FAILED"}")

        return ResponseEntity.ok(Enable2FAResponse(
            qrCode = qrCodeDataUrl,
            secret = secret,
            message = "Scan this QR code with your authenticator app, then enter the 6-digit code to verify"
        ))
    }

    @PostMapping("/2fa/verify")
    fun verify2FA(
        @Valid @RequestBody request: Verify2FARequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, Any>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""
        
        println("🔐 2FA Verification attempt for user: $username with code: ${request.code}")

        // Get the pending TOTP secret
        val secret = keycloakAdminService.getPendingTotpSecret(username)
        println("🔐 Retrieved pending secret for $username: ${if (secret != null) "found (${secret.take(4)}...)" else "NOT FOUND"}")
        
        if (secret == null) {
            return ResponseEntity.badRequest().body(mapOf(
                "success" to "false",
                "message" to "No pending 2FA setup found. Please start the setup process again."
            ))
        }

        // Verify the TOTP code
        val isValidCode = totpService.verifyCode(request.code, secret)
        println("🔐 Code verification result: $isValidCode")
        
        if (!isValidCode) {
            return ResponseEntity.badRequest().body(mapOf(
                "success" to "false",
                "message" to "Invalid verification code. Please check your authenticator app and try again."
            ))
        }

        // Generate recovery codes
        val recoveryCodes = recoveryCodeService.generateRecoveryCodes()
        val hashedCodes = recoveryCodes.map { recoveryCodeService.hashCode(it) }
        println("🔐 Generated ${recoveryCodes.size} recovery codes for $username")

        // Code is valid - configure TOTP in Keycloak with recovery codes
        val configured = keycloakAdminService.configureTOTP(username, secret, request.code, hashedCodes)
        if (!configured) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf(
                "success" to "false",
                "message" to "Failed to enable 2FA. Please try again."
            ))
        }

        // Clear the pending secret
        keycloakAdminService.clearPendingTotpSecret(username)

        return ResponseEntity.ok(mapOf(
            "success" to "true",
            "message" to "Two-factor authentication enabled successfully!",
            "recoveryCodes" to recoveryCodes
        ))
    }

    @PostMapping("/2fa/disable")
    fun disable2FA(authentication: Authentication): ResponseEntity<Map<String, String>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        // Check if 2FA is enabled
        if (!keycloakAdminService.is2FAEnabled(username)) {
            return ResponseEntity.badRequest().body(mapOf(
                "message" to "Two-factor authentication is not enabled"
            ))
        }

        // Disable 2FA in Keycloak
        val disabled = keycloakAdminService.disable2FA(username)
        if (!disabled) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf(
                "message" to "Failed to disable 2FA. Please try again."
            ))
        }

        return ResponseEntity.ok(mapOf(
            "message" to "Two-factor authentication disabled successfully"
        ))
    }

    @GetMapping("/2fa/status")
    fun get2FAStatus(authentication: Authentication): Map<String, Boolean> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        val isEnabled = keycloakAdminService.is2FAEnabled(username)

        return mapOf(
            "enabled" to isEnabled
        )
    }

    @PostMapping("/2fa/login-verify")
    fun verify2FALogin(
        @Valid @RequestBody request: Verify2FARequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, String>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""
        
        println("🔐 2FA Login Verification for user: $username with code: ${request.code}")

        // Both TOTP and recovery codes are 6 digits, try TOTP first then recovery
        val cleanCode = request.code.trim()
        
        // Try TOTP code first
        val secret = keycloakAdminService.getConfiguredTotpSecret(username)
        
        if (secret == null) {
            println("❌ No TOTP secret configured for user: $username")
            return ResponseEntity.badRequest().body(mapOf(
                "success" to "false",
                "message" to "No 2FA configuration found for this user."
            ))
        }

        val isValidTotpCode = totpService.verifyCode(cleanCode, secret)
        println("🔐 TOTP code verification result: $isValidTotpCode")
        
        if (isValidTotpCode) {
            println("✅ 2FA Login Verification successful with TOTP for user: $username")
            return ResponseEntity.ok(mapOf(
                "success" to "true",
                "message" to "Two-factor authentication verified successfully!"
            ))
        }
        
        // TOTP failed, try recovery code
        val isValidRecoveryCode = keycloakAdminService.verifyAndConsumeRecoveryCode(username, cleanCode)
        
        if (isValidRecoveryCode) {
            println("✅ 2FA Login Verification successful using recovery code for user: $username")
            return ResponseEntity.ok(mapOf(
                "success" to "true",
                "message" to "Two-factor authentication verified successfully with recovery code!"
            ))
        }
        
        println("❌ Invalid code for user: $username")
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapOf(
            "success" to "false",
            "message" to "Invalid verification code. Please try again."
        ))
    }

    @PostMapping("/profile-picture", consumes = ["multipart/form-data"])
    @CrossOrigin(
        originPatterns = ["*"],
        allowCredentials = "true",
        methods = [RequestMethod.POST, RequestMethod.OPTIONS],
        allowedHeaders = ["*"]
    )
    fun uploadProfilePicture(
        @RequestParam("profilePicture") file: org.springframework.web.multipart.MultipartFile,
        authentication: Authentication
    ): ResponseEntity<Map<String, String>> {
        // Check if MongoDB is available
        if (profilePictureService == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(
                mapOf("message" to "Profile picture service is not available. MongoDB is required.")
            )
        }

        // Get username from JWT token
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        // Validate file
        if (file.isEmpty) {
            return ResponseEntity.badRequest().body(
                mapOf("message" to "No file provided")
            )
        }

        // Validate file type (only images)
        val contentType = file.contentType
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().body(
                mapOf("message" to "File must be an image")
            )
        }

        // Validate file size (max 5MB)
        val maxSize = 5 * 1024 * 1024 // 5MB in bytes
        if (file.size > maxSize) {
            return ResponseEntity.badRequest().body(
                mapOf("message" to "File size must not exceed 5MB")
            )
        }

        return try {
            // Store profile picture in MongoDB GridFS
            val profilePicture = profilePictureService.storeProfilePicture(username, file)
            
            // Return success with image URL
            ResponseEntity.ok(
                mapOf(
                    "message" to "Profile picture uploaded successfully",
                    "imageUrl" to "/api/user/profile-picture/$username"
                )
            )
        } catch (e: Exception) {
            println("Error uploading profile picture for user $username: ${e.message}")
            e.printStackTrace()
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf("message" to "Failed to upload profile picture. Please try again.")
            )
        }
    }

    @GetMapping("/profile-picture/{username}")
    fun getProfilePicture(
        @PathVariable username: String,
        authentication: Authentication
    ): ResponseEntity<*> {
        // Check if MongoDB is available
        if (profilePictureService == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(
                mapOf("message" to "Profile picture service is not available. MongoDB is required.")
            )
        }

        // Security: Verify the authenticated user matches the requested username
        val jwt = authentication.principal as Jwt
        val authenticatedUsername = jwt.claims["preferred_username"] as? String ?: ""
        
        if (authenticatedUsername != username) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                mapOf("message" to "You can only access your own profile picture")
            )
        }
        
        return try {
            // Get profile picture metadata
            val profilePicture = profilePictureService.getProfilePictureMetadata(username)
                ?: return ResponseEntity.notFound().build<Any>()

            // Get file from GridFS
            val (gridFsFile, inputStream) = profilePictureService.getProfilePictureFile(profilePicture.gridFsId)
                ?: return ResponseEntity.notFound().build<Any>()

            // Return file with appropriate content type
            ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(profilePicture.contentType))
                .contentLength(profilePicture.size)
                .header("Content-Disposition", "inline; filename=\"${profilePicture.filename}\"")
                .body(InputStreamResource(inputStream))
        } catch (e: Exception) {
            println("Error retrieving profile picture for user $username: ${e.message}")
            e.printStackTrace()
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build<Any>()
        }
    }

    @DeleteMapping("/profile-picture")
    fun deleteProfilePicture(authentication: Authentication): ResponseEntity<Map<String, String>> {
        // Check if MongoDB is available
        if (profilePictureService == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(
                mapOf("message" to "Profile picture service is not available. MongoDB is required.")
            )
        }

        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        return try {
            val deleted = profilePictureService.deleteProfilePicture(username)
            
            if (deleted) {
                ResponseEntity.ok(
                    mapOf("message" to "Profile picture deleted successfully")
                )
            } else {
                ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    mapOf("message" to "No profile picture found")
                )
            }
        } catch (e: Exception) {
            println("Error deleting profile picture for user $username: ${e.message}")
            e.printStackTrace()
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf("message" to "Failed to delete profile picture. Please try again.")
            )
        }
    }

    /**
     * Get current user's barracks assignment
     */
    @GetMapping("/barracks")
    fun getMyBarracks(authentication: Authentication): ResponseEntity<Any> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        val firefighter = firefighterRepository.findByUsername(username)
        val barracks = firefighter?.barracks
        val barracksId = barracks?.id
        
        return if (barracks != null && barracksId != null) {
            ResponseEntity.ok(BarracksResponse(
                id = barracksId,
                name = barracks.name
            ))
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                mapOf("message" to "No barracks assigned")
            )
        }
    }

    /**
     * Update current user's barracks assignment
     */
    @PutMapping("/barracks")
    fun updateMyBarracks(
        @Valid @RequestBody request: UpdateBarracksRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, Any>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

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
            "message" to "Barracks updated successfully",
            "barracks" to (savedFirefighter.barracks?.let { barracks ->
                mapOf(
                    "id" to barracks.id,
                    "name" to barracks.name
                )
            } ?: emptyMap<String, Any>())
        ))
    }

    /**
     * Get current user's vehicle assignment
     */
    @GetMapping("/vehicle")
    fun getMyVehicle(authentication: Authentication): ResponseEntity<Any> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        val firefighter = firefighterRepository.findByUsername(username)
        val vehicle = firefighter?.vehicle
        val vehicleId = vehicle?.id
        
        return if (vehicle != null && vehicleId != null) {
            ResponseEntity.ok(VehicleResponse(
                id = vehicleId,
                licensePlate = vehicle.licensePlate
            ))
        } else {
            ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                mapOf("message" to "No vehicle assigned")
            )
        }
    }

    /**
     * Update current user's vehicle assignment
     */
    @PutMapping("/vehicle")
    fun updateMyVehicle(
        @Valid @RequestBody request: UpdateVehicleRequest,
        authentication: Authentication
    ): ResponseEntity<Map<String, Any>> {
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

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
            "message" to "Vehicle updated successfully",
            "vehicle" to (savedFirefighter.vehicle?.let { vehicle ->
                val vehicleId = vehicle.id
                if (vehicleId != null) {
                    mapOf(
                        "id" to vehicleId,
                        "licensePlate" to vehicle.licensePlate
                    )
                } else {
                    emptyMap<String, Any>()
                }
            } ?: emptyMap<String, Any>())
        ))
    }
}

