package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import sdmis.com.web_api.repositories.*
import sdmis.com.web_api.models.VehiclePosition
import java.time.LocalDateTime

/**
 * Controller spécialement conçu pour le simulateur Java
 * Format JSON simplifié et optimisé pour le parsing Java basique
 */
@RestController
@RequestMapping("/api/java-simul")
@CrossOrigin(originPatterns = ["*"], allowCredentials = "true")
class JavaSimulMGAController(
    private val vehicleRepo: VehicleRepository,
    private val posRepo: VehiclePositionRepository,
    private val incidentRepo: IncidentRepository,
    private val barracksRepo: BarracksRepository
) {

    /**
     * Retourne les casernes dans un format simplifié pour le simulateur Java
     * Format: [{"caserneId":1,"nom":"Caserne Centre","lat":45.74,"lon":4.819,"capacite":10}]
     */
    @GetMapping("/casernes")
    fun getCasernesForSimulator(): List<Map<String, Any>> {
        val barracks = barracksRepo.findAll()
        
        return barracks.map { barr ->
            mapOf(
                "barracksId" to (barr.id ?: 0),
                "nom" to (barr.name ?: "Barracks"),
                "lat" to (barr.latitude),
                "lon" to (barr.longitude),
                "capacite" to (barr.parkingCapacity ?: 10)
            )
        }
    }

    /**
     * Retourne les véhicules dans un format simplifié pour le simulateur Java
     * Format: [{"vehicleId":1,"name":"FPT-CONF","lat":45.74,"lon":4.819}]
     */
    @GetMapping("/vehicles")
    fun getVehiclesForSimulator(): List<Map<String, Any?>> {
        val vehicles = vehicleRepo.findAll()
        
        return vehicles.map { vehicle ->
            mapOf(
                "vehicleId" to (vehicle.id ?: 0),
                "name" to (vehicle.radioName ?: "TRUCK-${vehicle.id}"),
                "licensePlate" to (vehicle.licensePlate ?: ""),
                "lat" to (vehicle.latitude ?: 45.74),
                "lon" to (vehicle.longitude ?: 4.819),
                "status" to (vehicle.status ?: "CASERNE"),
                "availability" to (vehicle.availability ?: false),
                "radioName" to (vehicle.radioName ?: ""),
                "waterCapacity" to (vehicle.waterCapacity ?: 0),
                "porteeEchelle" to (vehicle.porteeEchelle ?: 0),
                "estMedicalise" to (vehicle.estMedicalise ?: false),
                "placesAssis" to (vehicle.placesAssis ?: 2),
                "height" to (vehicle.height ?: 0.0),
                "weight" to (vehicle.weight ?: 0.0),
                "barracksId" to (vehicle.barracksId ?: 0)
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
                "severity" to (incident.severity ?: "1"),
                "status" to (incident.status)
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
        
        val vehicle = vehicleRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()
        
        val lat = position["lat"] ?: return ResponseEntity.badRequest().build()
        val lon = position["lon"] ?: return ResponseEntity.badRequest().build()
        
        // Mettre à jour les coordonnées du véhicule
        vehicle.latitude = lat
        vehicle.longitude = lon
        vehicleRepo.save(vehicle)
        
        // Sauvegarder dans l'historique
        val positionRecord = VehiclePosition(
            vehicleId = vehicle.id!!,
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