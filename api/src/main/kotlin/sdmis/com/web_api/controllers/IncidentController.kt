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

    @PutMapping("/{id}")
    fun updateIncident(@PathVariable id: Int, @RequestBody updateData: Map<String, Any>): ResponseEntity<Incident> {
        return repository.findById(id).map { existingIncident ->

            // LOGIQUE HISTORIQUE pour le statut
            val newStatut = updateData["statut"] as? String ?: existingIncident.statut
            if (newStatut != existingIncident.statut) {
                val hist = HistoriqueIncident(
                    incidentId = existingIncident.id!!,
                    ancienStatut = existingIncident.statut,
                    nouveauStatut = newStatut
                )
                historiqueRepo.save(hist)
            }

            // Mise à jour des champs modifiables
            existingIncident.statut = newStatut
            if (updateData.containsKey("gravite")) {
                existingIncident.gravite = (updateData["gravite"] as Number).toInt()
            }
            if (updateData.containsKey("description")) {
                existingIncident.description = updateData["description"] as? String
            }

            val saved = repository.save(existingIncident)
            ResponseEntity.ok(saved)
        }.orElse(ResponseEntity.notFound().build())
    }
}