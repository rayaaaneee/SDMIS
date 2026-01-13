package sdmis.com.web_api.repository.mongo

import org.springframework.data.mongodb.repository.MongoRepository
import sdmis.com.web_api.models.TotpSecret
import java.util.Optional

/**
 * Repository for TotpSecret documents
 * 
 * Provides CRUD operations for TOTP secrets stored in MongoDB.
 * Used for 2FA (Two-Factor Authentication) management.
 */
interface TotpSecretRepository : MongoRepository<TotpSecret, String> {
    
    /**
     * Find TOTP secret by username
     * Returns Optional to handle case where user has no 2FA configured
     */
    fun findByUsername(username: String): Optional<TotpSecret>
    
    /**
     * Delete TOTP secret by username (disable 2FA)
     * Returns number of documents deleted (0 or 1)
     */
    fun deleteByUsername(username: String): Long
    
    /**
     * Check if user has 2FA enabled
     */
    fun existsByUsername(username: String): Boolean
    
    /**
     * Find enabled TOTP secret for a user
     */
    fun findByUsernameAndEnabledTrue(username: String): Optional<TotpSecret>
}
