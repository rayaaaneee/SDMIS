package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.security.core.Authentication
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import sdmis.com.web_api.services.KeycloakAdminService

data class UserProfileResponse(
    val username: String,
    val email: String?,
    val name: String?,
    val firstName: String?,
    val lastName: String?
)

data class UpdateProfileRequest(
    val firstName: String?,
    val lastName: String?,
    val email: String?
)

data class ChangePasswordRequest(
    val currentPassword: String,
    val newPassword: String
)

data class Enable2FAResponse(
    val qrCode: String,
    val secret: String,
    val message: String
)

data class Verify2FARequest(
    val code: String
)

@RestController
@RequestMapping("/api/user")
class UserController(
    private val keycloakAdminService: KeycloakAdminService
) {

    @GetMapping("/profile")
    fun getUserProfile(authentication: Authentication): UserProfileResponse {
        val jwt = authentication.principal as Jwt

        return UserProfileResponse(
            username = jwt.claims["preferred_username"] as? String ?: "",
            email = jwt.claims["email"] as? String,
            name = jwt.claims["name"] as? String,
            firstName = jwt.claims["given_name"] as? String,
            lastName = jwt.claims["family_name"] as? String
        )
    }

    @PutMapping("/profile")
    fun updateUserProfile(
        @RequestBody request: UpdateProfileRequest,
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
        @RequestBody request: ChangePasswordRequest,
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
}
