package sdmis.com.web_api.services

import org.keycloak.admin.client.KeycloakBuilder
import org.keycloak.admin.client.resource.UsersResource
import org.keycloak.representations.idm.UserRepresentation
import org.keycloak.representations.idm.CredentialRepresentation
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import jakarta.annotation.PostConstruct
import org.slf4j.LoggerFactory
import java.util.regex.Pattern

/**
 * Service for managing users via Keycloak Admin API
 * SECURITY: Requires admin credentials via environment variables (no defaults!)
 */
@Service
class KeycloakAdminService {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val emailPattern = Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}$")

    @Value("\${keycloak.auth-server-url}")
    private lateinit var keycloakServerUrl: String

    @Value("\${keycloak.realm}")
    private lateinit var realm: String

    @Value("\${keycloak.admin.username}")
    private lateinit var adminUsername: String

    @Value("\${keycloak.admin.password}")
    private lateinit var adminPassword: String

    @Value("\${keycloak.admin.client-id:admin-cli}")
    private lateinit var adminClientId: String

    private lateinit var usersResource: UsersResource

    @PostConstruct
    fun init() {
        val keycloak = KeycloakBuilder.builder()
            .serverUrl(keycloakServerUrl)
            .realm("master") // Admin client uses master realm
            .clientId(adminClientId)
            .username(adminUsername)
            .password(adminPassword)
            .build()

        usersResource = keycloak.realm(realm).users()
    }

    /**
     * Get user by username
     */
    fun getUserByUsername(username: String): UserRepresentation? {
        val users = usersResource.search(username, true)
        return users.firstOrNull { it.username == username }
    }

    /**
     * Update user profile information with input validation
     */
    fun updateUserProfile(username: String, email: String?, firstName: String?, lastName: String?): Boolean {
        return try {
            // Validate inputs
            if (username.isBlank()) {
                logger.warn("[SECURITY] Attempt to update profile with empty username")
                return false
            }

            // Validate email if provided
            if (email != null && email.isNotBlank() && !isValidEmail(email)) {
                logger.warn("[SECURITY] Attempt to update profile with invalid email: {}", email.take(10))
                return false
            }

            val user = getUserByUsername(username) ?: return false
            
            email?.let { if (it.isNotBlank()) user.email = it }
            firstName?.let { if (it.isNotBlank()) user.firstName = it }
            lastName?.let { if (it.isNotBlank()) user.lastName = it }

            usersResource.get(user.id).update(user)
            logger.info("User profile updated: {}", username)
            true
        } catch (e: Exception) {
            logger.error("Error updating user profile for {}: {}", username, e.message)
            false
        }
    }

    /**
     * Validate email format
     */
    private fun isValidEmail(email: String): Boolean {
        return emailPattern.matcher(email).matches()
    }

    /**
     * Change user password with strength validation
     */
    fun changePassword(username: String, newPassword: String): Boolean {
        return try {
            // Validate inputs
            if (username.isBlank() || newPassword.isBlank()) {
                logger.warn("[SECURITY] Attempt to change password with empty username or password")
                return false
            }

            // Validate password strength (min 8 chars)
            if (newPassword.length < 8) {
                logger.warn("[SECURITY] Attempt to set weak password for {}", username)
                return false
            }

            val user = getUserByUsername(username) ?: return false

            val credential = CredentialRepresentation().apply {
                type = CredentialRepresentation.PASSWORD
                value = newPassword
                isTemporary = false
            }

            usersResource.get(user.id).resetPassword(credential)
            logger.info("Password changed for user: {}", username)
            true
        } catch (e: Exception) {
            logger.error("Error changing password for {}: {}", username, e.message)
            false
        }
    }

    /**
     * Verify user password (for current password validation)
     * Note: This is a workaround since Keycloak Admin API doesn't provide direct password verification
     */
    fun verifyPassword(username: String, password: String): Boolean {
        return try {
            // Attempt to obtain a token with the provided credentials
            val keycloak = KeycloakBuilder.builder()
                .serverUrl(keycloakServerUrl)
                .realm(realm)
                .clientId("sdmis-frontend")
                .username(username)
                .password(password)
                .build()

            // If we can get the token, password is correct
            keycloak.tokenManager().accessToken
            logger.debug("Password verification successful for: {}", username)
            true
        } catch (e: Exception) {
            logger.warn("[SECURITY] Failed password verification attempt for: {}", username)
            false
        }
    }

    /**
     * Get user details including email verification status
     */
    fun getUserDetails(username: String): Map<String, Any?>? {
        val user = getUserByUsername(username) ?: run {
            logger.warn("[SECURITY] Attempt to get details for non-existent user: {}", username)
            return null
        }
        
        return mapOf(
            "id" to user.id,
            "username" to user.username,
            "email" to user.email,
            "firstName" to user.firstName,
            "lastName" to user.lastName,
            "emailVerified" to user.isEmailVerified,
            "enabled" to user.isEnabled
        )
    }
}
