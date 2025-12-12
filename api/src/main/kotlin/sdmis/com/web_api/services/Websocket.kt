package sdmis.com.web_api.services

import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Service
import sdmis.com.web_api.models.Incident

@Service
class IncidentWsPublisher(
    private val messagingTemplate: SimpMessagingTemplate
) {
    fun publishIncidentChanged(incident: Incident) {
        println("🛰️ [IncidentWsPublisher] publish /topic/incidents id=${incident.id} statut=${incident.statut}")
        messagingTemplate.convertAndSend("/topic/incidents", incident)
    }
}
