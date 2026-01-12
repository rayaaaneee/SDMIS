package sdmis.com.web_api.services

import org.springframework.stereotype.Service
import java.security.SecureRandom
import java.security.MessageDigest

/**
 * Service for managing backup/recovery codes for 2FA
 */
@Service
class RecoveryCodeService {

    companion object {
        const val CODE_LENGTH = 6
        const val NUMBER_OF_CODES = 4
        // Alphanumeric characters (letters + digits) for recovery codes
        // Excludes confusing characters: 0/O, 1/I/L
        private const val CHARACTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
    }

    private val random = SecureRandom()

    /**
     * Generate a set of recovery codes
     * @return List of recovery codes in plain text
     */
    fun generateRecoveryCodes(): List<String> {
        return (1..NUMBER_OF_CODES).map { generateSingleCode() }
    }

    /**
     * Generate a single recovery code
     */
    private fun generateSingleCode(): String {
        return (1..CODE_LENGTH)
            .map { CHARACTERS[random.nextInt(CHARACTERS.length)] }
            .joinToString("")
    }

    /**
     * Hash a recovery code for storage
     * @param code The plain text recovery code
     * @return SHA-256 hash of the code
     */
    fun hashCode(code: String): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val hash = digest.digest(code.toByteArray())
        return hash.joinToString("") { "%02x".format(it) }
    }

    /**
     * Verify a recovery code against a hash
     * @param code The plain text code to verify
     * @param hash The stored hash
     * @return true if the code matches the hash
     */
    fun verifyCode(code: String, hash: String): Boolean {
        return hashCode(code) == hash
    }
}
