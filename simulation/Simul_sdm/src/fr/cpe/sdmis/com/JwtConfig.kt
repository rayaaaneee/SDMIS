package sdmis.com.web_api.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.authentication.AbstractAuthenticationToken
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter
import org.springframework.beans.factory.annotation.Value
import java.util.stream.Collectors

/**
 * JWT Authentication Configuration for Keycloak
 * Configures proper JWT decoding and authority extraction from Keycloak claims
 */
@Configuration
class JwtConfig {

    @Value("\${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}")
    private lateinit var jwkSetUri: String

    /**
     * JwtDecoder bean - validates and decodes JWT tokens
     * Uses the JWK Set URI from Keycloak for signature verification
     */
    @Bean
    fun jwtDecoder(): JwtDecoder {
        return NimbusJwtDecoder.withJwkSetUri(jwkSetUri).build()
    }

    /**
     * JwtAuthenticationConverter - converts JWT claims to Spring Security authorities
     * Extracts roles from Keycloak's realm_access.roles claim
     */
    @Bean
    fun jwtAuthenticationConverter(): JwtAuthenticationConverter {
        val converter = JwtAuthenticationConverter()
        
        // Extract authorities from Keycloak realm_access.roles
        converter.setJwtGrantedAuthoritiesConverter { jwt: Jwt ->
            extractKeycloakRoles(jwt)
        }
        
        return converter
    }

    /**
     * Extract roles from Keycloak JWT claims
     * Keycloak provides roles in: jwt["realm_access"]["roles"] = List<String>
     * We convert them to Spring GrantedAuthority with ROLE_ prefix for Spring Security
     */
    private fun extractKeycloakRoles(jwt: Jwt): Collection<GrantedAuthority> {
        val roles = mutableListOf<GrantedAuthority>()
        
        // Get realm_access claim
        val realmAccess = jwt.getClaimAsMap("realm_access") ?: return roles
        
        // Extract roles from realm_access
        @Suppress("UNCHECKED_CAST")
        val rolesList = realmAccess["roles"] as? List<String> ?: return roles
        
        // Convert each role to GrantedAuthority with ROLE_ prefix
        roles.addAll(
            rolesList.map { role -> 
                SimpleGrantedAuthority("ROLE_$role")
            }
        )
        
        // Also try to extract from resource_access if present
        val resourceAccess = jwt.getClaimAsMap("resource_access") ?: return roles
        
        @Suppress("UNCHECKED_CAST")
        val clientResourceAccess = resourceAccess[jwt.getClaimAsString("aud")] as? Map<String, Any>
        if (clientResourceAccess != null) {
            @Suppress("UNCHECKED_CAST")
            val clientRoles = clientResourceAccess["roles"] as? List<String> ?: return roles
            roles.addAll(
                clientRoles.map { role -> 
                    SimpleGrantedAuthority("ROLE_$role")
                }
            )
        }
        
        return roles
    }
}