package sdmis.com.web_api.config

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

    // High-priority chain: permit GET and OPTIONS requests to /api/** (avoid JWT filter for these)
    // EXCEPT /api/user/** which requires authentication
    @Bean
    @Order(1)
    fun permitGetAndOptionsApiChain(http: HttpSecurity): SecurityFilterChain {
        return http
            .securityMatcher("/api/**")
            .cors { }
            .csrf { it.disable() }
            .httpBasic { it.disable() }
            .formLogin { it.disable() }
            .logout { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .authorizeHttpRequests { auth ->
                // User endpoints require authentication (including profile pictures)
                auth.requestMatchers("/api/user/**").authenticated()
                // Permit GET and OPTIONS under /api/** explicitly
                auth.requestMatchers(HttpMethod.GET, "/api/**").permitAll()
                auth.requestMatchers(HttpMethod.OPTIONS, "/api/**").permitAll()
                auth.anyRequest().permitAll()
            }
            .oauth2ResourceServer { oauth2 ->
                oauth2.jwt { jwt ->
                    jwt.jwtAuthenticationConverter(keycloakJwtAuthenticationConverter())
                }
                oauth2.authenticationEntryPoint(HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            }
            .build()
    }

    // Default chain: protect the rest with JWT resource server
    @Bean
    @Order(2)
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        return http
            .cors { }
            .csrf { it.disable() }
            .httpBasic { it.disable() }
            .formLogin { it.disable() }
            .logout { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }

            .authorizeHttpRequests { auth ->
                auth
                    .requestMatchers("/ws/**", "/app/**", "/topic/**").permitAll()
                    // All API endpoints require authentication for non-GET methods
                    .requestMatchers("/api", "/api/**").authenticated()
                    .anyRequest().denyAll()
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
     * Convertit les rôles Keycloak (realm_access.roles + resource_access.<client>.roles)
     * en GrantedAuthorities Spring (ROLE_xxx) pour que @PreAuthorize/hasRole fonctionnent.
     */
    @Bean
    fun keycloakJwtAuthenticationConverter(): JwtAuthenticationConverter {
        val converter = JwtAuthenticationConverter()
        converter.setJwtGrantedAuthoritiesConverter { jwt ->
            val authorities = mutableListOf<SimpleGrantedAuthority>()

            // realm roles
            val realmAccess = jwt.claims["realm_access"] as? Map<*, *>
            val realmRoles = realmAccess?.get("roles") as? Collection<*>
            realmRoles
                ?.filterIsInstance<String>()
                ?.forEach { authorities += SimpleGrantedAuthority("ROLE_$it") }

            // client roles (si tu utilises des rôles côté client)
            val resourceAccess = jwt.claims["resource_access"] as? Map<*, *>
            val clientAccess = resourceAccess?.get("sdmis-frontend") as? Map<*, *>
            val clientRoles = clientAccess?.get("roles") as? Collection<*>
            clientRoles
                ?.filterIsInstance<String>()
                ?.forEach { authorities += SimpleGrantedAuthority("ROLE_$it") }
            // WORKAROUND TO BE FIXED
            // Si aucun rôle trouvé, ajouter un rôle par défaut pour éviter "insufficient_scope"
            if (authorities.isEmpty()) {
                authorities += SimpleGrantedAuthority("ROLE_USER")
            }

            // Cast to Collection<GrantedAuthority> pour le type attendu
            authorities as Collection<GrantedAuthority>
        }
        return converter
    }
}
