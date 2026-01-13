package sdmis.com.web_api.services

import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mock
import org.mockito.junit.jupiter.MockitoExtension
import org.mockito.kotlin.*
import org.springframework.messaging.simp.SimpMessagingTemplate
import sdmis.com.web_api.models.Incident

@ExtendWith(MockitoExtension::class)
class IncidentWsPublisherTest {

    @Mock
    private lateinit var messagingTemplate: SimpMessagingTemplate

    private lateinit var publisher: IncidentWsPublisher

    @BeforeEach
    fun setUp() {
        publisher = IncidentWsPublisher(messagingTemplate)
    }

    @Test
    fun `publishIncidentChanged sends incident to topic`() {
        val incident = Incident(
            id = 1,
            type = "Incendie",
            status = "SIGNALE",
            latitude = 45.75,
            longitude = 4.85
        )

        publisher.publishIncidentChanged(incident)

        verify(messagingTemplate).convertAndSend("/topic/incidents", incident)
    }

    @Test
    fun `publishIncidentChanged sends incident with different status`() {
        val incident = Incident(
            id = 2,
            type = "Accident",
            status = "EN_COURS",
            latitude = 45.76,
            longitude = 4.86,
            severity = 3
        )

        publisher.publishIncidentChanged(incident)

        verify(messagingTemplate).convertAndSend(
            eq("/topic/incidents"),
            argThat<Incident> { this.id == 2 && this.status == "EN_COURS" }
        )
    }

    @Test
    fun `publishIncidentChanged handles deleted status`() {
        val incident = Incident(
            id = 1,
            type = "Incendie",
            status = "DELETED",
            latitude = 45.75,
            longitude = 4.85
        )

        publisher.publishIncidentChanged(incident)

        verify(messagingTemplate).convertAndSend(
            eq("/topic/incidents"),
            argThat<Incident> { this.status == "DELETED" }
        )
    }
}
