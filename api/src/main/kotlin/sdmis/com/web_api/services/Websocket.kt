@Service
class IncidentWsPublisher(
    private val messagingTemplate: SimpMessagingTemplate
) {
    fun publishIncidentChanged(incident: Incident) {
        // Ici tu peux mapper vers un DTO si tu veux
        messagingTemplate.convertAndSend("/topic/incidents", incident)
    }
}
