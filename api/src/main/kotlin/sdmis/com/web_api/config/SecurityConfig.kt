package sdmis.com.web_api.config

import jakarta.annotation.PostConstruct
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.annotation.Order
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.HttpStatusEntryPoint

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(securedEnabled = true, jsr250Enabled = true)
class SecurityConfig {

    @Value("${sdmis.security.client-id}")
    private lateinit var clientId: String

    @Value("${sdmis.security.admin-role}")
    private lateinit var adminRole: String

    private val normalizedAdminRole: String
        get() = adminRole.removePrefix("ROLE_")

    @PostConstruct
    fun validateConfig() {
        require(clientId.isNotBlank()) { "sdmis.security.client-id must be set" }
        require(adminRole.isNotBlank()) { "sdmis.security.admin-role must be set" }
    }

    /**
     * High-priority chain for WebSocket handshake.
     * Must be Order(1) to match /ws/** BEFORE the API chain tries to authenticate it.
     * Caddy strips /api prefix, so backend receives /ws not /api/ws.
     */
    @Bean
    @Order(1)
    fun webSocketSecurityFilterChain(http: HttpSecurity): SecurityFilterChain {
        return http
            .securityMatcher("/ws", "/ws/**")
            .cors { }
            .csrf { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .authorizeHttpRequests { auth ->
                auth.anyRequest().permitAll()
            }
            .build()
    }

    /**
     * Main API security chain.
     * - GET/OPTIONS: permitAll (public read)
     * - POST/PUT/PATCH/DELETE: authenticated
     * - /user/**: always authenticated
     */
    @Bean
    @Order(2)
    fun apiSecurityFilterChain(http: HttpSecurity): SecurityFilterChain {
        return http
            .securityMatcher("/api/**")
            .cors { }
            .csrf { it.disable() }
            .httpBasic { it.disable() }
            .formLogin { it.disable() }
            .logout { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .authorizeHttpRequests { auth ->
                // User endpoints require authentication
                auth.requestMatchers("/api/user/**").authenticated()
                
                // Public read-only endpoints
                auth.requestMatchers(HttpMethod.GET, "/api/**").permitAll()
                auth.requestMatchers(HttpMethod.OPTIONS, "/api/**").permitAll()
                
                // All write operations require authentication
                auth.requestMatchers(HttpMethod.POST, "/api/**").authenticated()
                auth.requestMatchers(HttpMethod.PUT, "/api/**").authenticated()
                auth.requestMatchers(HttpMethod.PATCH, "/api/**").authenticated()
                auth.requestMatchers(HttpMethod.DELETE, "/api/**").authenticated()
                
                // Deny anything else
                auth.anyRequest().denyAll()
            }
            .oauth2ResourceServer { oauth2 ->
                oauth2.jwt { jwt ->
                    jwt.jwtAuthenticationConverter(keycloakJwtAuthenticationConverter())
                }
                oauth2.authenticationEntryPoint(HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            }
            .build()
    }

    /**
     * Fallback chain for STOMP message broker paths.
     */
    @Bean
    @Order(3)
    fun stompSecurityFilterChain(http: HttpSecurity): SecurityFilterChain {
        return http
            .securityMatcher("/app/**", "/topic/**")
            .cors { }
            .csrf { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .authorizeHttpRequests { auth ->
                auth.anyRequest().permitAll()
            }
            .build()
    }

    @Bean
    fun keycloakJwtAuthenticationConverter(): JwtAuthenticationConverter {
        val converter = JwtAuthenticationConverter()
        converter.setJwtGrantedAuthoritiesConverter { jwt ->
            val authorities = mutableListOf<SimpleGrantedAuthority>()

            val realmAccess = jwt.claims["realm_access"] as? Map<*, *>
            val realmRoles = realmAccess?.get("roles") as? Collection<*>
            realmRoles?.filterIsInstance<String>()
                ?.forEach { authorities += SimpleGrantedAuthority("ROLE_$it") }

            val resourceAccess = jwt.claims["resource_access"] as? Map<*, *>
            val clientAccess = resourceAccess?.get(clientId) as? Map<*, *>
            val clientRoles = clientAccess?.get("roles") as? Collection<*>
            clientRoles?.filterIsInstance<String>()
                ?.forEach { authorities += SimpleGrantedAuthority("ROLE_$it") }

            authorities as Collection<GrantedAuthority>
        }
        return converter
    }
}
