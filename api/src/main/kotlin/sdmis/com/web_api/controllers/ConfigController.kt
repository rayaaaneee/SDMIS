package sdmis.com.web_api.controllers

import org.springframework.beans.factory.annotation.Value
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping

/**
 * ConfigController: Provides frontend with non-sensitive configuration.
 *
 * This endpoint allows the frontend to fetch public configuration like:
 * - Google Maps API Key (restricted to frontend domains)
 * - Feature flags
 * - etc.
 *
 * SECURITY: Only non-sensitive data should be exposed here.
 * Backend secrets (database passwords, internal tokens, etc.) MUST NEVER be exposed.
 */
@RestController
@RequestMapping("/api/config")
class ConfigController {

    @Value("\${app.google-maps.api-key:}")
    private val googleMapsApiKey: String = ""

    /**
     * GET /api/config/public
     * Returns public configuration for frontend
     */
    @GetMapping("/public")
    fun getPublicConfig(): PublicConfigResponse {
        return PublicConfigResponse(
            googleMapsApiKey = if (googleMapsApiKey.isNotBlank()) googleMapsApiKey else null
        )
    }

    /**
     * GET /api/config/maps-key
     * Returns Google Maps API key if enabled
     */
    @GetMapping("/maps-key")
    fun getMapsKey(): MapsKeyResponse {
        return MapsKeyResponse(
            apiKey = if (googleMapsApiKey.isNotBlank()) googleMapsApiKey else null,
            enabled = googleMapsApiKey.isNotBlank()
        )
    }
}

/**
 * Response DTO for public configuration
 */
data class PublicConfigResponse(
    val googleMapsApiKey: String? = null
)

/**
 * Response DTO for Google Maps key
 */
data class MapsKeyResponse(
    val apiKey: String? = null,
    val enabled: Boolean = false
)
