package sdmis.com.web_api.services

import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Service
import sdmis.com.web_api.models.Incident
import sdmis.com.web_api.dto.IncidentDto
import sdmis.com.web_api.dto.TypeIncidentDto

@Service
class IncidentWebSocketPublisher(
    private val messagingTemplate: SimpMessagingTemplate
) {
    fun publishIncidentChanged(incident: Incident) {
        val dto = IncidentDto(
            id = incident.id,
            type = incident.type ?: incident.typeIncident?.nom,
            typeIncident = incident.typeIncident?.let { TypeIncidentDto(it.id, it.nom, it.categorie) },
            latitude = incident.latitude,
            longitude = incident.longitude,
            severity = incident.severity,
            status = incident.status
        )
        println("🛰️ [IncidentWsPublisher] publish /topic/incidents id=${dto.id} status=${dto.status}")
        messagingTemplate.convertAndSend("/topic/incidents", dto)
    }
}
