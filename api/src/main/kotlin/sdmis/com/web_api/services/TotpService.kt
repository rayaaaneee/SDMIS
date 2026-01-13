package sdmis.com.web_api.services

import dev.samstevens.totp.code.*
import dev.samstevens.totp.exceptions.QrGenerationException
import dev.samstevens.totp.qr.QrData
import dev.samstevens.totp.qr.ZxingPngQrGenerator
import dev.samstevens.totp.secret.DefaultSecretGenerator
import dev.samstevens.totp.time.SystemTimeProvider
import org.springframework.stereotype.Service
import java.util.Base64

/**
 * Service for managing TOTP (Time-based One-Time Password) operations
 * Used for Two-Factor Authentication (2FA)
 */
@Service
class TotpService {

    private val secretGenerator = DefaultSecretGenerator()
    private val qrGenerator = ZxingPngQrGenerator()
    private val timeProvider = SystemTimeProvider()
    private val codeGenerator = DefaultCodeGenerator()
    private val codeVerifier = DefaultCodeVerifier(codeGenerator, timeProvider)

    companion object {
        const val ISSUER = "SDMIS"
        const val DIGITS = 6
        const val PERIOD = 30
    }

    /**
     * Generate a new TOTP secret for a user
     * @return Base32 encoded secret
     */
    fun generateSecret(): String {
        return secretGenerator.generate()
    }

    /**
     * Generate QR code data URL for the authenticator app
     * @param username The username to display in the authenticator app
     * @param secret The TOTP secret
     * @return Base64 encoded PNG image as a data URL
     */
    fun generateQrCodeDataUrl(username: String, secret: String): String {
        val qrData = QrData.Builder()
            .label(username)
            .secret(secret)
            .issuer(ISSUER)
            .algorithm(HashingAlgorithm.SHA1)
            .digits(DIGITS)
            .period(PERIOD)
            .build()

        return try {
            val imageData = qrGenerator.generate(qrData)
            "data:image/png;base64," + Base64.getEncoder().encodeToString(imageData)
        } catch (e: QrGenerationException) {
            throw RuntimeException("Failed to generate QR code", e)
        }
    }

    /**
     * Generate the otpauth:// URI for manual entry in authenticator apps
     * @param username The username
     * @param secret The TOTP secret
     * @return otpauth URI string
     */
    fun generateOtpAuthUri(username: String, secret: String): String {
        return "otpauth://totp/$ISSUER:$username?secret=$secret&issuer=$ISSUER&algorithm=SHA1&digits=$DIGITS&period=$PERIOD"
    }

    /**
     * Verify a TOTP code against a secret
     * @param code The 6-digit code entered by the user
     * @param secret The user's TOTP secret
     * @return true if the code is valid, false otherwise
     */
    fun verifyCode(code: String, secret: String): Boolean {
        return try {
            codeVerifier.isValidCode(secret, code)
        } catch (e: Exception) {
            false
        }
    }

    /**
     * Generate the current TOTP code for a secret (for testing purposes)
     * @param secret The TOTP secret
     * @return The current 6-digit code
     */
    fun generateCurrentCode(secret: String): String {
        return codeGenerator.generate(secret, Math.floorDiv(timeProvider.time, PERIOD.toLong()))
    }
}
