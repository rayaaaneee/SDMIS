package sdmis.com.web_api.services

import org.slf4j.LoggerFactory
import org.springframework.amqp.rabbit.annotation.RabbitListener
import org.springframework.stereotype.Service
import sdmis.com.web_api.dto.IncidentMessage
import sdmis.com.web_api.models.Incident
import sdmis.com.web_api.repositories.IncidentRepository
import sdmis.com.web_api.repositories.TypeIncidentRepository
import sdmis.com.web_api.models.TypeIncident

@Service
class IncidentQueueListener(
    private val incidentRepository: IncidentRepository,
    private val incidentWsPublisher: IncidentWsPublisher,
    private val typeIncidentRepository: TypeIncidentRepository
) {

    private val logger = LoggerFactory.getLogger(javaClass)

    @RabbitListener(queues = ["\${sdmis.queues.incident-in}"])
    fun onIncidentMessage(msg: IncidentMessage) {
        try {
            logger.info("[RABBIT] Incident reçu: {}", msg)

            if (msg.latitude == null || msg.longitude == null) {
                logger.warn("[RABBIT] Incident sans coordonnées -> ignore")
                return
            }

            // si id fourni → update, sinon → création
            val incident = if (msg.id != null) {
                val existing = incidentRepository.findById(msg.id).orElse(null)
                if (existing != null) {
                    existing.copy(
                        type = msg.type ?: existing.type,
                        latitude = msg.latitude ?: existing.latitude,
                        longitude = msg.longitude ?: existing.longitude,
                        gravite = msg.gravite ?: existing.gravite,
                        status = msg.statut ?: existing.status
                    )
                } else {
                    Incident(
                        id = null,
                        type = msg.type,
                        latitude = msg.latitude,
                        longitude = msg.longitude,
                        gravite = msg.gravite,
                        status = msg.statut ?: "new"
                    )
                }
            } else {
                Incident(
                    id = null,
                    type = msg.type,
                    latitude = msg.latitude,
                    longitude = msg.longitude,
                    gravite = msg.gravite,
                    status = msg.statut ?: "new"
                )
            }

            // Resolve and set typeIncident based on provided 'type' name
            if (incident.type != null) {
                val t = typeIncidentRepository.findByNomIgnoreCase(incident.type!!)
                    ?: typeIncidentRepository.save(TypeIncident(nom = incident.type!!))
                incident.typeIncident = t
            }

            val saved = incidentRepository.save(incident)
            incidentWsPublisher.publishIncidentChanged(saved)

            logger.info("[RABBIT] Incident enregistré et poussé en WebSocket: {}", saved)
        } catch (e: Exception) {
            logger.error("[RABBIT] Failed to process message", e)
        }
    }
}
