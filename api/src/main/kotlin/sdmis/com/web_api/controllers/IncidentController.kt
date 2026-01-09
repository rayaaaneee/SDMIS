package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*
import sdmis.com.web_api.dto.IncidentDto
import sdmis.com.web_api.dto.TypeIncidentDto
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import sdmis.com.web_api.services.IncidentWsPublisher

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(originPatterns = ["*"], allowCredentials = "true")
class IncidentController(
    private val repository: IncidentRepository,
    private val historiqueRepo: HistoriqueIncidentRepository,
    private val typeIncidentRepository: TypeIncidentRepository,
    private val incidentWsPublisher: IncidentWsPublisher
) {

    private fun Incident.toDto(): IncidentDto = IncidentDto(
        id = this.id,
        type = this.type ?: this.typeIncident?.nom,
        typeIncident = this.typeIncident?.let { TypeIncidentDto(it.id, it.nom, it.categorie) },
        latitude = this.latitude,
        longitude = this.longitude,
        severity = this.severity,
        status = this.status
    )

    @GetMapping
    fun getAllIncidents(): List<IncidentDto> = repository.findAll().map { it.toDto() }

    @GetMapping("/{id}")
    fun getIncident(@PathVariable id: Int): ResponseEntity<IncidentDto> {
        return repository.findById(id)
            .map { ResponseEntity.ok(it.toDto()) }
            .orElse(ResponseEntity.notFound().build())
    }

    @PostMapping
    fun createIncident(@RequestBody incident: Incident): ResponseEntity<Incident> {
        // Map type string to TypeIncident entity
        if (incident.type != null && incident.typeIncident == null) {
            val typeIncident = typeIncidentRepository.findByNomIgnoreCase(incident.type!!)
            incident.typeIncident = typeIncident
        }
        
        val savedIncident = repository.save(incident)

        println("✅ [POST] createIncident id=${savedIncident.id} status=${savedIncident.status} type=${savedIncident.type} typeIncident=${savedIncident.typeIncident?.nom}")
        incidentWsPublisher.publishIncidentChanged(savedIncident)

        return ResponseEntity.status(HttpStatus.CREATED).body(savedIncident)
    }

    @PutMapping("/{id}")
    fun updateIncident(
        @PathVariable id: Int,
        @RequestBody incidentDetails: Incident
    ): ResponseEntity<Incident> {
        return repository.findById(id).map { existingIncident ->

            if (incidentDetails.status != existingIncident.status) {
                val hist = HistoriqueIncident(
                    incidentId = existingIncident.id!!,
                    previousStatus = existingIncident.status,
                    newStatus = incidentDetails.status
                )
                historiqueRepo.save(hist)
            }

            val updatedIncident = existingIncident.apply {
                this.type = incidentDetails.type ?: this.type
                this.latitude = incidentDetails.latitude
                this.longitude = incidentDetails.longitude
                this.severity = incidentDetails.severity ?: this.severity
                this.status = incidentDetails.status
                this.besoinEau = incidentDetails.besoinEau
                this.besoinEchelle = incidentDetails.besoinEchelle
                this.besoinMedecin = incidentDetails.besoinMedecin
                
                // Map type string to TypeIncident entity if provided
                if (incidentDetails.type != null && incidentDetails.typeIncident == null) {
                    val typeIncident = typeIncidentRepository.findByNomIgnoreCase(incidentDetails.type!!)
                    this.typeIncident = typeIncident
                }
            }
            val saved = repository.save(updatedIncident)

            println("✅ [PUT] updateIncident id=${saved.id} status=${saved.status} type=${saved.type} typeIncident=${saved.typeIncident?.nom}")
            incidentWsPublisher.publishIncidentChanged(saved)

            ResponseEntity.ok(saved)
        }.orElse(ResponseEntity.notFound().build())
    }

    @DeleteMapping("/{id}")
    fun deleteIncident(@PathVariable id: Int): ResponseEntity<Any> {
        return repository.findById(id).map { incident ->
            repository.delete(incident)
            println("✅ [DELETE] deleteIncident id=${id}")
            incidentWsPublisher.publishIncidentChanged(incident.copy(status = "DELETED"))
            ResponseEntity.ok(mapOf("message" to "Incident supprimé", "id" to id) as Any)
        }.orElse(ResponseEntity.notFound().build())
    }
}
