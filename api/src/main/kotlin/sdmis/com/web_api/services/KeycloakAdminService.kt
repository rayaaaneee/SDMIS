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
import java.util.concurrent.ConcurrentHashMap
import sdmis.com.web_api.repository.mongo.TotpSecretRepository
import sdmis.com.web_api.models.TotpSecret
import com.fasterxml.jackson.databind.ObjectMapper

/**
 * Data class representing a user from Keycloak
 */
data class KeycloakUser(
    val id: String,
    val username: String,
    val email: String?,
    val firstName: String?,
    val lastName: String?,
    val enabled: Boolean,
    val roles: List<String>,
    val createdTimestamp: Long?
)

/**
 * Service for managing users via Keycloak Admin API
 * SECURITY: Requires admin credentials via environment variables (no defaults!)
 */
@Service
class KeycloakAdminService(
    private val totpSecretRepository: TotpSecretRepository
) {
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
    
    // In-memory cache for pending TOTP secrets (temporary storage during 2FA setup)
    // Key: username, Value: TOTP secret
    private val pendingTotpSecrets = ConcurrentHashMap<String, String>()
    
    // Client ID for roles - make it accessible
    @Value("\${keycloak.resource:sdmis-frontend}")
    private lateinit var clientId: String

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
     * Get all users from Keycloak with their roles
     */
    fun getAllUsers(): List<KeycloakUser> {
        return try {
            val keycloak = KeycloakBuilder.builder()
                .serverUrl(keycloakServerUrl)
                .realm("master")
                .clientId(adminClientId)
                .username(adminUsername)
                .password(adminPassword)
                .build()
            
            val realmResource = keycloak.realm(realm)
            val users = realmResource.users().list()
            
            // Get the sdmis-frontend client to fetch client roles
            val clients = realmResource.clients().findByClientId(clientId)
            val client = clients.firstOrNull()
            
            users.map { user ->
                val userRoles = mutableListOf<String>()
                
                // Get client roles
                if (client != null) {
                    try {
                        val clientRoles = realmResource.users().get(user.id)
                            .roles().clientLevel(client.id).listEffective()
                        userRoles.addAll(clientRoles.map { it.name })
                    } catch (e: Exception) {
                        println("Could not fetch client roles for user ${user.username}: ${e.message}")
                    }
                }
                
                // Get realm roles
                try {
                    val realmRoles = realmResource.users().get(user.id)
                        .roles().realmLevel().listEffective()
                    userRoles.addAll(realmRoles.map { it.name })
                } catch (e: Exception) {
                    println("Could not fetch realm roles for user ${user.username}: ${e.message}")
                }
                
                KeycloakUser(
                    id = user.id,
                    username = user.username,
                    email = user.email,
                    firstName = user.firstName,
                    lastName = user.lastName,
                    enabled = user.isEnabled,
                    roles = userRoles.distinct(),
                    createdTimestamp = user.createdTimestamp
                )
            }
        } catch (e: Exception) {
            println("Error fetching all users: ${e.message}")
            e.printStackTrace()
            emptyList()
        }
    }
    
    /**
     * Update user roles in Keycloak
     * @param username The username of the user
     * @param newRole The new role to assign (USER, OPERATOR, ADMIN)
     */
    fun updateUserRole(username: String, newRole: String): Boolean {
        return try {
            val keycloak = KeycloakBuilder.builder()
                .serverUrl(keycloakServerUrl)
                .realm("master")
                .clientId(adminClientId)
                .username(adminUsername)
                .password(adminPassword)
                .build()
            
            val realmResource = keycloak.realm(realm)
            val user = getUserByUsername(username) ?: return false
            val userRolesResource = realmResource.users().get(user.id).roles()
            
            // Get the sdmis-frontend client
            val clients = realmResource.clients().findByClientId(clientId)
            val client = clients.firstOrNull() ?: return false
            
            val clientRolesResource = userRolesResource.clientLevel(client.id)
            
            // Get available roles
            val availableRoles = realmResource.clients().get(client.id).roles().list()
            
            // Remove existing custom roles (USER, OPERATOR, ADMIN)
            val currentRoles = clientRolesResource.listEffective()
            val rolesToRemove = currentRoles.filter { 
                it.name in listOf("USER", "OPERATOR", "ADMIN", "user", "operator", "admin")
            }
            if (rolesToRemove.isNotEmpty()) {
                clientRolesResource.remove(rolesToRemove)
            }
            
            // Add the new role
            val roleToAdd = availableRoles.find { 
                it.name.equals(newRole, ignoreCase = true) 
            }
            
            if (roleToAdd != null) {
                clientRolesResource.add(listOf(roleToAdd))
                println("✅ Role updated for user $username: $newRole")
                true
            } else {
                println("❌ Role not found: $newRole")
                false
            }
        } catch (e: Exception) {
            println("Error updating user role: ${e.message}")
            e.printStackTrace()
            false
        }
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

    /**
     * Check if 2FA/TOTP is enabled for a user
     * Uses MongoDB for persistent storage
     */
    fun is2FAEnabled(username: String): Boolean {
        val enabled = totpSecretRepository.existsByUsername(username)
        println("🔍 2FA check for $username: enabled=$enabled (from MongoDB)")
        return enabled
    }

    /**
     * Configure TOTP credential for a user
     * Stores the secret in MongoDB AND creates OTP credential in Keycloak
     * @param username The username
     * @param secret The TOTP secret (Base32 encoded)
     * @param initialCode The initial 6-digit code for verification
     * @param recoveryCodes List of hashed recovery codes
     * @return true if TOTP was configured successfully
     */
    fun configureTOTP(username: String, secret: String, initialCode: String, recoveryCodes: List<String> = emptyList()): Boolean {
        return try {
            val user = getUserByUsername(username) ?: throw Exception("User not found")
            
            // 1. Create OTP credential in Keycloak
            val otpCredentialCreated = createOtpCredentialInKeycloak(user.id, secret)
            if (!otpCredentialCreated) {
                println("⚠️ Could not create OTP credential in Keycloak, trying alternative method...")
                // Try alternative: set totp attribute to true
                setUserTotpAttribute(user.id, true)
            }
            
            // 2. Store the secret in MongoDB for our verification
            val existingSecret = totpSecretRepository.findByUsername(username)
            
            if (existingSecret.isPresent) {
                // Update existing secret with recovery codes
                val updated = existingSecret.get().copy(
                    secret = secret, 
                    enabled = true,
                    recoveryCodes = recoveryCodes
                )
                totpSecretRepository.save(updated)
            } else {
                // Create new TOTP secret with recovery codes
                val totpSecret = TotpSecret(
                    username = username,
                    secret = secret,
                    enabled = true,
                    recoveryCodes = recoveryCodes
                )
                totpSecretRepository.save(totpSecret)
            }
            
            println("✅ 2FA configured for user: $username (secret + ${recoveryCodes.size} recovery codes stored in MongoDB + Keycloak)")
            true
        } catch (e: Exception) {
            println("Error configuring TOTP: ${e.message}")
            e.printStackTrace()
            false
        }
    }
    
    /**
     * Create OTP credential in Keycloak using the Admin API
     */
    private fun createOtpCredentialInKeycloak(userId: String, secret: String): Boolean {
        return try {
            val userResource = usersResource.get(userId)
            
            // Create OTP credential data structure for Keycloak
            // Keycloak stores OTP credentials with specific structure
            val objectMapper = ObjectMapper()
            
            val otpSecretData = objectMapper.writeValueAsString(mapOf(
                "subType" to "totp",
                "secret" to secret,
                "digits" to 6,
                "counter" to 0,
                "period" to 30,
                "algorithm" to "HmacSHA1"
            ))
            
            val credentialData = objectMapper.writeValueAsString(mapOf(
                "subType" to "totp",
                "digits" to 6,
                "counter" to 0,
                "period" to 30,
                "algorithm" to "HmacSHA1"
            ))
            
            val otpCredential = CredentialRepresentation().apply {
                type = "otp"
                // The secretData contains the actual secret
                secretData = otpSecretData
                // credentialData contains the config
                this.credentialData = credentialData
                userLabel = "TOTP Authenticator"
            }
            
            // Remove any existing OTP credentials first
            val existingCredentials = userResource.credentials()
            existingCredentials.filter { it.type == "otp" }.forEach { cred ->
                println("🗑️ Removing existing OTP credential: ${cred.id}")
                userResource.removeCredential(cred.id)
            }
            
            // Try using the user's totp attribute method if direct credential fails
            println("🔐 Creating OTP credential for user $userId")
            
            // The Keycloak Admin API doesn't have a direct createCredential for OTP
            // We need to use a workaround - mark the user as having OTP configured
            val user = userResource.toRepresentation()
            user.isTotp = true
            
            // Store secret in user attributes (used by some Keycloak versions)
            if (user.attributes == null) {
                user.attributes = mutableMapOf()
            }
            user.attributes["totp_secret"] = listOf(secret)
            user.attributes["totp_enabled"] = listOf("true")
            
            userResource.update(user)
            
            println("✅ User marked with totp=true and secret stored in attributes")
            true
        } catch (e: Exception) {
            println("❌ Error creating OTP credential in Keycloak: ${e.message}")
            e.printStackTrace()
            false
        }
    }
    
    /**
     * Set user totp attribute in Keycloak
     */
    private fun setUserTotpAttribute(userId: String, enabled: Boolean) {
        try {
            val userResource = usersResource.get(userId)
            val user = userResource.toRepresentation()
            user.isTotp = enabled
            userResource.update(user)
            println("✅ User totp flag set to $enabled")
        } catch (e: Exception) {
            println("❌ Error setting totp attribute: ${e.message}")
        }
    }

    /**
     * Disable 2FA/TOTP for a user
     */
    fun disable2FA(username: String): Boolean {
        return try {
            // 1. Remove from MongoDB
            totpSecretRepository.deleteByUsername(username)
            
            // 2. Remove from Keycloak
            val user = getUserByUsername(username)
            if (user != null) {
                removeOtpCredentialFromKeycloak(user.id)
            }
            
            println("✅ 2FA disabled for user: $username (removed from MongoDB + Keycloak)")
            true
        } catch (e: Exception) {
            println("Error disabling 2FA: ${e.message}")
            false
        }
    }
    
    /**
     * Remove OTP credential and attributes from Keycloak
     */
    private fun removeOtpCredentialFromKeycloak(userId: String) {
        try {
            val userResource = usersResource.get(userId)
            
            // Remove OTP credentials
            val credentials = userResource.credentials()
            credentials.filter { it.type == "otp" }.forEach { cred ->
                println("🗑️ Removing OTP credential: ${cred.id}")
                userResource.removeCredential(cred.id)
            }
            
            // Clear totp flag and attributes
            val user = userResource.toRepresentation()
            user.isTotp = false
            user.attributes?.remove("totp_secret")
            user.attributes?.remove("totp_enabled")
            userResource.update(user)
            
            println("✅ OTP credential removed from Keycloak for user $userId")
        } catch (e: Exception) {
            println("❌ Error removing OTP credential from Keycloak: ${e.message}")
        }
    }
    
    /**
     * Get the configured TOTP secret for a user (for validation during login)
     */
    fun getConfiguredTotpSecret(username: String): String? {
        return totpSecretRepository.findByUsernameAndEnabledTrue(username)
            .map { it.secret }
            .orElse(null)
    }

    /**
     * Store TOTP secret temporarily for a user (before verification)
     * Uses in-memory cache (only needed during setup flow)
     */
    fun storePendingTotpSecret(username: String, secret: String): Boolean {
        return try {
            pendingTotpSecrets[username] = secret
            println("✅ Stored pending TOTP secret in memory for user: $username")
            true
        } catch (e: Exception) {
            println("Error storing pending TOTP secret: ${e.message}")
            false
        }
    }

    /**
     * Get the pending TOTP secret for a user
     */
    fun getPendingTotpSecret(username: String): String? {
        val secret = pendingTotpSecrets[username]
        println("📖 Reading pending secret for $username: ${if (secret != null) "found" else "not found"}")
        return secret
    }

    /**
     * Clear the pending TOTP secret after successful verification
     */
    fun clearPendingTotpSecret(username: String): Boolean {
        pendingTotpSecrets.remove(username)
        println("🗑️ Cleared pending TOTP secret for user: $username")
        return true
    }

    /**
     * Verify and consume a recovery code
     * @param username The username
     * @param code The recovery code to verify
     * @return true if the code is valid and was consumed successfully
     */
    fun verifyAndConsumeRecoveryCode(username: String, code: String): Boolean {
        return try {
            val totpSecretOpt = totpSecretRepository.findByUsernameAndEnabledTrue(username)
            if (!totpSecretOpt.isPresent) {
                println("❌ No enabled 2FA found for user: $username")
                return false
            }

            val totpSecret = totpSecretOpt.get()
            val recoveryCodes = totpSecret.recoveryCodes
            
            if (recoveryCodes.isEmpty()) {
                println("❌ No recovery codes available for user: $username")
                return false
            }

            // Check if the code matches any of the hashed recovery codes
            val matchIndex = recoveryCodes.indexOfFirst { hashedCode ->
                try {
                    val digest = java.security.MessageDigest.getInstance("SHA-256")
                    val hash = digest.digest(code.toByteArray())
                    val computedHash = hash.joinToString("") { "%02x".format(it) }
                    computedHash == hashedCode
                } catch (e: Exception) {
                    false
                }
            }

            if (matchIndex == -1) {
                println("❌ Invalid recovery code for user: $username")
                return false
            }

            // Remove the used recovery code
            val updatedCodes = recoveryCodes.toMutableList()
            updatedCodes.removeAt(matchIndex)
            
            val updatedSecret = totpSecret.copy(recoveryCodes = updatedCodes)
            totpSecretRepository.save(updatedSecret)
            
            println("✅ Recovery code verified and consumed for user: $username (${updatedCodes.size} codes remaining)")
            true
        } catch (e: Exception) {
            println("Error verifying recovery code: ${e.message}")
            e.printStackTrace()
            false
        }
    }
}
