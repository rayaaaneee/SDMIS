package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.models.Incident
import sdmis.com.web_api.models.HistoriqueIncident
import sdmis.com.web_api.repositories.HistoriqueIncidentRepository
import sdmis.com.web_api.repositories.IncidentRepository
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = ["*"])
class IncidentController(
    private val repository: IncidentRepository,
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
    fun createIncident(@RequestBody incident: Incident): ResponseEntity<Incident> {
        val savedIncident = repository.save(incident)
        return ResponseEntity.status(HttpStatus.CREATED).body(savedIncident)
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
                type = incidentDetails.type ?: existingIncident.type,
                latitude = incidentDetails.latitude ?: existingIncident.latitude,
                longitude = incidentDetails.longitude ?: existingIncident.longitude,
                gravite = incidentDetails.gravite ?: existingIncident.gravite,
                statut = incidentDetails.statut
            )
            val saved = repository.save(updatedIncident)
            ResponseEntity.ok(saved)
        }.orElse(ResponseEntity.notFound().build())
    }

    @DeleteMapping("/{id}")
    fun deleteIncident(@PathVariable id: Int): ResponseEntity<Void> {
        return if (repository.existsById(id)) {
            try {
                repository.deleteById(id)
                ResponseEntity.noContent().build()
            } catch (e: Exception) {
                ResponseEntity.status(HttpStatus.CONFLICT).build()
            }
        } else {
            ResponseEntity.notFound().build()
        }
    }
}