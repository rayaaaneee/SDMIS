package sdmis.com.web_api.models

import org.springframework.data.annotation.Id
import org.springframework.data.annotation.CreatedDate
import org.springframework.data.annotation.LastModifiedDate
import org.springframework.data.mongodb.core.mapping.Document
import org.springframework.data.mongodb.core.index.Indexed
import java.time.Instant

/**
 * TotpSecret document stored in MongoDB TotpSecrets collection
 * 
 * This document stores TOTP (Time-based One-Time Password) secrets for 2FA.
 * Each user can have only one configured TOTP secret (enforced by unique index on username).
 */
@Document(collection = "TotpSecrets")
data class TotpSecret(
    @Id
    val id: String? = null,
    
    @Indexed(unique = true)
    val username: String,
    
    /** Base32 encoded TOTP secret */
    val secret: String,
    
    /** Whether 2FA is currently enabled for this user */
    val enabled: Boolean = true,
    
    /** Hashed recovery codes (SHA-256) */
    val recoveryCodes: List<String> = emptyList(),
    
    @CreatedDate
    val createdDate: Instant? = null,
    
    @LastModifiedDate
    val lastModifiedDate: Instant? = null
)
