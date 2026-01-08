package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import sdmis.com.web_api.repositories.*
import sdmis.com.web_api.models.VehiculePosition
import java.time.LocalDateTime

/**
 * Controller spécialement conçu pour le simulateur Java
 * Format JSON simplifié et optimisé pour le parsing Java basique
 */
@RestController
@RequestMapping("/api/java-simul")
@CrossOrigin(originPatterns = ["*"], allowCredentials = "true")
class JavaSimulMGAController(
    private val vehiculeRepo: VehiculeRepository,
    private val posRepo: VehiculePositionRepository,
    private val incidentRepo: IncidentRepository,
    private val caserneRepo: CaserneRepository
) {

    /**
     * Retourne les casernes dans un format simplifié pour le simulateur Java
     * Format: [{"caserneId":1,"nom":"Caserne Centre","lat":45.74,"lon":4.819,"capacite":10}]
     */
    @GetMapping("/casernes")
    fun getCasernesForSimulator(): List<Map<String, Any>> {
        val casernes = caserneRepo.findAll()
        
        return casernes.map { caserne ->
            mapOf(
                "caserneId" to (caserne.id ?: 0),
                "nom" to (caserne.nom ?: "Caserne"),
                "lat" to (caserne.latitude),
                "lon" to (caserne.longitude),
                "capacite" to (caserne.capaciteParking ?: 10)
            )
        }
    }

    /**
     * Retourne les véhicules dans un format simplifié pour le simulateur Java
     * Format: [{"vehicleId":1,"name":"FPT-CONF","lat":45.74,"lon":4.819}]
     */
    @GetMapping("/vehicles")
    fun getVehiclesForSimulator(): List<Map<String, Any?>> {
        val vehicules = vehiculeRepo.findAll()
        
        return vehicules.map { vehicule ->
            mapOf(
                "vehicleId" to (vehicule.id ?: 0),
                "name" to (vehicule.nomRadio ?: "TRUCK-${vehicule.id}"),
                "immatriculation" to (vehicule.immatriculation ?: ""),
                "lat" to (vehicule.latitude ?: 45.74),
                "lon" to (vehicule.longitude ?: 4.819),
                "status" to (vehicule.statut ?: "CASERNE"),
                "available" to (vehicule.disponibilite ?: false),
                "nomRadio" to (vehicule.nomRadio ?: ""),
                "statut" to (vehicule.statut ?: "CASERNE"),
                "disponibilite" to (vehicule.disponibilite ?: false),
                "capaciteEau" to (vehicule.capaciteEau ?: 0),
                "porteeEchelle" to (vehicule.porteeEchelle ?: 0),
                "estMedicalise" to (vehicule.estMedicalise ?: false),
                "placesAssis" to (vehicule.placesAssis ?: 2),
                "hauteur" to (vehicule.hauteur ?: 0.0),
                "poids" to (vehicule.poids ?: 0.0),
                "caserneId" to (vehicule.caserneId ?: 0),
                "caserneNom" to "Caserne ${vehicule.caserneId ?: 1}"
            )
        }
    }

    /**
     * Retourne les incidents dans un format simplifié
     * Format: [{"incidentId":1,"type":"INCENDIE","lat":45.764,"lon":4.8357,"gravity":3,"status":"SIGNALE"}]
     */
    @GetMapping("/incidents")
    fun getIncidentsForSimulator(): List<Map<String, Any>> {
        val incidents = incidentRepo.findAll()
        
        return incidents.map { incident ->
            mapOf(
                "incidentId" to (incident.id ?: 0),
                "type" to (incident.typeIncident?.nom ?: "INCIDENT"),
                "lat" to (incident.latitude),
                "lon" to (incident.longitude),
                "gravity" to (incident.gravite ?: 1),
                "status" to (incident.statut)
            )
        }
    }

    /**
     * Met à jour la position d'un véhicule (format simplifié)
     */
    @PostMapping("/vehicles/{id}/position")
    fun updateVehiclePosition(
        @PathVariable id: Int,
        @RequestBody position: Map<String, Double>
    ): ResponseEntity<Map<String, Any>> {
        
        val vehicule = vehiculeRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()
        
        val lat = position["lat"] ?: return ResponseEntity.badRequest().build()
        val lon = position["lon"] ?: return ResponseEntity.badRequest().build()
        
        // Mettre à jour les coordonnées du véhicule
        vehicule.latitude = lat
        vehicule.longitude = lon
        vehiculeRepo.save(vehicule)
        
        // Sauvegarder dans l'historique
        val positionRecord = VehiculePosition(
            vehiculeId = vehicule.id!!,
            latitude = lat,
            longitude = lon,
            timestamp = LocalDateTime.now()
        )
        posRepo.save(positionRecord)
        
        return ResponseEntity.ok(mapOf(
            "success" to true,
            "vehicleId" to id,
            "newLat" to lat,
            "newLon" to lon,
            "message" to "Position updated successfully"
        ))
    }

    /**
     * Crée un incident (format simplifié)
     */
    @PostMapping("/incidents")
    fun createIncident(@RequestBody incidentData: Map<String, Any>): ResponseEntity<Map<String, Any>> {
        // Cette route utilise les mêmes données que l'IncidentController existant
        // mais avec un format de réponse simplifié
        
        return ResponseEntity.ok(mapOf(
            "success" to true,
            "message" to "Use /api/incidents for incident creation",
            "redirect" to "/api/incidents"
        ))
    }

    /**
     * Route de test pour vérifier la connectivité
     */
    @GetMapping("/ping")
    fun ping(): Map<String, Any> {
        return mapOf(
            "status" to "OK",
            "message" to "Java Simulator API is working",
            "timestamp" to LocalDateTime.now().toString()
        )
    }
}