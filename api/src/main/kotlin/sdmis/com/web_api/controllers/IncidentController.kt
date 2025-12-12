package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import sdmis.com.web_api.dtos.CreateIncidentDto

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = ["*"])
class IncidentController(
    private val repository: IncidentRepository,
    private val typeRepo: TypeIncidentRepository,
    private val historiqueRepo: HistoriqueIncidentRepository) {

    @GetMapping
    fun getAllIncidents(): List<Incident> = repository.findAll()

    @GetMapping("/{id}")
    fun getIncident(@PathVariable id: Int): ResponseEntity<Incident> {
        return repository.findById(id)
            .map { ResponseEntity.ok(it) }
            .orElse(ResponseEntity.notFound().build())
    }

    @PostMapping
    fun create(@RequestBody dto: CreateIncidentDto): ResponseEntity<Any> {
        // 1. Récupérer le Type d'incident via son ID
        val typeInc = typeRepo.findById(dto.type_incident_id).orElse(null)
            ?: return ResponseEntity.badRequest().body("ID Type Incident invalide")

        // 2. Créer l'entité
        val incident = Incident(
            typeIncident = typeInc,
            latitude = dto.latitude,
            longitude = dto.longitude,
            gravite = dto.gravite,
            description = dto.description,
            statut = "SIGNALE"
        )

        // 3. Sauvegarder
        val saved = repository.save(incident)
        return ResponseEntity.status(HttpStatus.CREATED).body(saved)
    }

    @PutMapping("/{id}")
    fun updateIncident(@PathVariable id: Int, @RequestBody incidentDetails: Incident): ResponseEntity<Incident> {
        return repository.findById(id).map { existingIncident ->

            // LOGIQUE HISTORIQUE
            if (incidentDetails.statut != existingIncident.statut) {
                val hist = HistoriqueIncident(
                    incidentId = existingIncident.id!!,
                    ancienStatut = existingIncident.statut,
                    nouveauStatut = incidentDetails.statut
                )
                historiqueRepo.save(hist)
            }

            val updatedIncident = existingIncident.copy(
                latitude = incidentDetails.latitude ?: existingIncident.latitude,
                longitude = incidentDetails.longitude ?: existingIncident.longitude,
                gravite = incidentDetails.gravite ?: existingIncident.gravite,
                statut = incidentDetails.statut
            )
            val saved = repository.save(updatedIncident)
            ResponseEntity.ok(saved)
        }.orElse(ResponseEntity.notFound().build())
    }
}