package sdmis.com.web_api.services

import org.keycloak.admin.client.KeycloakBuilder
import org.keycloak.admin.client.resource.UsersResource
import org.keycloak.representations.idm.UserRepresentation
import org.keycloak.representations.idm.CredentialRepresentation
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import jakarta.annotation.PostConstruct

/**
 * Service for managing users via Keycloak Admin API
 */
@Service
class KeycloakAdminService {

    @Value("\${keycloak.auth-server-url}")
    private lateinit var keycloakServerUrl: String

    @Value("\${keycloak.realm}")
    private lateinit var realm: String

    @Value("\${keycloak.admin.username:admin}")
    private lateinit var adminUsername: String

    @Value("\${keycloak.admin.password:admin}")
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
     * Update user profile information
     */
    fun updateUserProfile(username: String, email: String?, firstName: String?, lastName: String?): Boolean {
        return try {
            val user = getUserByUsername(username) ?: return false
            
            email?.let { user.email = it }
            firstName?.let { user.firstName = it }
            lastName?.let { user.lastName = it }

            usersResource.get(user.id).update(user)
            true
        } catch (e: Exception) {
            println("Error updating user profile: ${e.message}")
            false
        }
    }

    /**
     * Change user password
     */
    fun changePassword(username: String, newPassword: String): Boolean {
        return try {
            val user = getUserByUsername(username) ?: return false

            val credential = CredentialRepresentation().apply {
                type = CredentialRepresentation.PASSWORD
                value = newPassword
                isTemporary = false
            }

            usersResource.get(user.id).resetPassword(credential)
            true
        } catch (e: Exception) {
            println("Error changing password: ${e.message}")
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
            true
        } catch (e: Exception) {
            false
        }
    }

    /**
     * Get user details including email verification status
     */
    fun getUserDetails(username: String): Map<String, Any?>? {
        val user = getUserByUsername(username) ?: return null
        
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
