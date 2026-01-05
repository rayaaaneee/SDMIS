package sdmis.com.web_api.config

import org.springframework.amqp.core.Queue
import org.springframework.amqp.rabbit.connection.ConnectionFactory
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter
import org.springframework.amqp.support.converter.MessageConverter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.amqp.rabbit.annotation.EnableRabbit
import com.fasterxml.jackson.databind.ObjectMapper
import org.springframework.beans.factory.annotation.Value

@Configuration
@EnableRabbit
class RabbitConfig(

    @Value("\${sdmis.queues.incident-in}")
    private val incidentInQueueName: String
) {

    @Bean
    fun incidentInQueue(): Queue =
        Queue(incidentInQueueName, true)  // durable

    @Bean
    fun jacksonMessageConverter(objectMapper: ObjectMapper): MessageConverter {
        // Version simple, compatible avec Spring AMQP 3.x
        return Jackson2JsonMessageConverter(objectMapper)
    }

    @Bean
    fun rabbitListenerContainerFactory(
        connectionFactory: ConnectionFactory,
        messageConverter: MessageConverter
    ): SimpleRabbitListenerContainerFactory {
        val factory = SimpleRabbitListenerContainerFactory()
        factory.setConnectionFactory(connectionFactory)
        factory.setMessageConverter(messageConverter)   // ⬅️ important pour IncidentMessage
        factory.setMissingQueuesFatal(false)
        return factory
    }
}
