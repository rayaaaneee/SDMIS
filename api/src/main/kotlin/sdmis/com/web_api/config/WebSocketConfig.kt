package sdmis.com.web_api.config

import org.springframework.context.annotation.Configuration
import org.springframework.messaging.simp.config.MessageBrokerRegistry
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker
import org.springframework.web.socket.config.annotation.StompEndpointRegistry
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer

@Configuration
@EnableWebSocketMessageBroker
class WebSocketConfig : WebSocketMessageBrokerConfigurer {

    override fun configureMessageBroker(config: MessageBrokerRegistry) {
        // Simple memory-based broker for dev and small loads
        config.enableSimpleBroker("/topic")
        config.setApplicationDestinationPrefixes("/app")
    }

    override fun registerStompEndpoints(registry: StompEndpointRegistry) {
        // Register both native WebSocket and SockJS fallback so both transports work.
        // Endpoint is /api/ws to match Caddy routing (handle /api/* keeps prefix)
        registry.addEndpoint("/api/ws")
            .setAllowedOriginPatterns("*")

        registry.addEndpoint("/api/ws")
            .setAllowedOriginPatterns("*")
            .withSockJS()
    }
    
}
