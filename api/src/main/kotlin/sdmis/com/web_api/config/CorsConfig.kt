package sdmis.com.web_api.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.CorsConfigurationSource
import org.springframework.web.cors.UrlBasedCorsConfigurationSource

@Configuration
class CorsConfig {

    @Bean
    fun corsConfigurationSource(): CorsConfigurationSource {
        val configuration = CorsConfiguration()
        
        // Allow origin patterns (supports wildcards)
        configuration.allowedOriginPatterns = listOf(
            "http://localhost:*",
            "http://localhost",
            "https://sdmis-cpe.duckdns.org",
            "https://*.duckdns.org"
        )
        
        // Allow specific HTTP methods
        configuration.allowedMethods = listOf(
            "GET",
            "POST",
            "PUT",
            "DELETE",
            "OPTIONS"
        )
        
        // Allow specific headers
        configuration.allowedHeaders = listOf(
            "Authorization",
            "Content-Type",
            "Accept"
        )
        
        // Allow credentials (cookies, authorization headers)
        configuration.allowCredentials = true
        
        // Max age for preflight cache
        configuration.maxAge = 3600L
        
        val source = UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", configuration)
        
        return source
    }
}
