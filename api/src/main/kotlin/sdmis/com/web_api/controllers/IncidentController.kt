package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.models.Incident
import sdmis.com.web_api.models.HistoriqueIncident
import sdmis.com.web_api.repositories.HistoriqueIncidentRepository
import sdmis.com.web_api.repositories.IncidentRepository
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import sdmis.com.web_api.services.IncidentWsPublisher

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = ["*"])
class IncidentController(
    private val repository: IncidentRepository,
    private val historiqueRepo: HistoriqueIncidentRepository,
    private val incidentWsPublisher: IncidentWsPublisher
) {

    data class TypeIncidentDto(
        val id: Int?,
        val nom: String?,
        val categorie: String?
    )

    data class IncidentDto(
        val id: Int?,
        val type: String?,
        val typeIncident: TypeIncidentDto?,
        val latitude: Double?,
        val longitude: Double?,
        val gravite: Int?,
        val statut: String?
    )

    private fun Incident.toDto(): IncidentDto = IncidentDto(
        id = this.id,
        type = this.type ?: this.typeIncident?.nom,
        typeIncident = this.typeIncident?.let { TypeIncidentDto(it.id, it.nom, it.categorie) },
        latitude = this.latitude,
        longitude = this.longitude,
        gravite = this.gravite,
        statut = this.statut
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
        val savedIncident = repository.save(incident)

        println("✅ [POST] createIncident id=${savedIncident.id} statut=${savedIncident.statut}")
        incidentWsPublisher.publishIncidentChanged(savedIncident)

        return ResponseEntity.status(HttpStatus.CREATED).body(savedIncident)
    }

    @PutMapping("/{id}")
    fun updateIncident(
        @PathVariable id: Int,
        @RequestBody incidentDetails: Incident
    ): ResponseEntity<Incident> {
        return repository.findById(id).map { existingIncident ->

            if (incidentDetails.statut != existingIncident.statut) {
                val hist = HistoriqueIncident(
                    incidentId = existingIncident.id!!,
                    ancienStatut = existingIncident.statut,
                    nouveauStatut = incidentDetails.statut
                )
                historiqueRepo.save(hist)
            }

            val updatedIncident = existingIncident.copy(
                type = incidentDetails.type ?: existingIncident.type,
                latitude = incidentDetails.latitude ?: existingIncident.latitude,
                longitude = incidentDetails.longitude ?: existingIncident.longitude,
                gravite = incidentDetails.gravite ?: existingIncident.gravite,
                statut = incidentDetails.statut ?: existingIncident.statut
            )
            val saved = repository.save(updatedIncident)

            println("✅ [PUT] updateIncident id=${saved.id} statut=${saved.statut}")
            incidentWsPublisher.publishIncidentChanged(saved)

            ResponseEntity.ok(saved)
        }.orElse(ResponseEntity.notFound().build())
    }
}
