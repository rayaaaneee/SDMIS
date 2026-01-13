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
import jakarta.validation.Valid
import jakarta.validation.constraints.*

data class UserProfileResponse(
    val username: String,
    val email: String?,
    val name: String?,
    val firstName: String?,
    val lastName: String?,
    val profilePictureUrl: String?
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

@RestController
@RequestMapping("/api/user")
@CrossOrigin(originPatterns = ["*"], allowCredentials = "true")
@Validated
class UserController(
    private val keycloakAdminService: KeycloakAdminService,
    @Autowired(required = false)
    private val profilePictureService: ProfilePictureService?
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

        return UserProfileResponse(
            username = username,
            email = jwt.claims["email"] as? String,
            name = jwt.claims["name"] as? String,
            firstName = jwt.claims["given_name"] as? String,
            lastName = jwt.claims["family_name"] as? String,
            profilePictureUrl = profilePictureUrl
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
    fun enable2FA(authentication: Authentication): Enable2FAResponse {
        // TODO: Implement Keycloak Admin API call to enable 2FA
        // For now, return a mock QR code and secret
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        // In a real implementation:
        // 1. Generate TOTP secret
        // 2. Register secret in Keycloak for this user
        // 3. Generate QR code URL
        // 4. Return QR code and secret

        val mockSecret = "JBSWY3DPEHPK3PXP" // Base32 encoded secret
        val qrCodeUrl = "otpauth://totp/SDMIS:$username?secret=$mockSecret&issuer=SDMIS"

        return Enable2FAResponse(
            qrCode = qrCodeUrl,
            secret = mockSecret,
            message = "Scan this QR code with your authenticator app"
        )
    }

    @PostMapping("/2fa/verify")
    fun verify2FA(
        @RequestBody request: Verify2FARequest,
        authentication: Authentication
    ): Map<String, String> {
        // TODO: Implement TOTP code verification
        // For now, accept any 6-digit code
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        if (request.code.length != 6 || !request.code.all { it.isDigit() }) {
            return mapOf(
                "success" to "false",
                "message" to "Invalid code format. Please enter a 6-digit code."
            )
        }

        // In a real implementation:
        // 1. Verify the TOTP code against the secret
        // 2. Enable 2FA in Keycloak if code is valid
        // 3. Return success/failure

        return mapOf(
            "success" to "true",
            "message" to "Two-factor authentication enabled successfully for user: $username"
        )
    }

    @PostMapping("/2fa/disable")
    fun disable2FA(authentication: Authentication): Map<String, String> {
        // TODO: Implement Keycloak Admin API call to disable 2FA
        val jwt = authentication.principal as Jwt
        val username = jwt.claims["preferred_username"] as? String ?: ""

        // In a real implementation:
        // 1. Remove 2FA configuration from Keycloak
        // 2. Invalidate backup codes if any

        return mapOf(
            "message" to "Two-factor authentication disabled successfully for user: $username"
        )
    }

    @GetMapping("/2fa/status")
    fun get2FAStatus(authentication: Authentication): Map<String, Boolean> {
        // TODO: Check if 2FA is enabled for this user in Keycloak
        // For now, return false (not enabled)

        return mapOf(
            "enabled" to false
        )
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
}

