package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import org.springframework.messaging.simp.SimpMessagingTemplate
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*
import sdmis.com.web_api.dtos.CreateVehicleDto
import sdmis.com.web_api.dtos.RouteDto
import java.time.LocalDateTime

@RestController
@RequestMapping("/api/vehicles")
@CrossOrigin(
    origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"],
    allowCredentials = "true"
)
@org.springframework.validation.annotation.Validated
class VehicleController(
    private val vehicleRepo: VehicleRepository,
    private val barracksRepo: BarracksRepository,
    private val posRepo: VehiclePositionRepository,
    private val materielRepo: MaterielEmbarqueRepository,
    private val messagingTemplate: SimpMessagingTemplate
) {

    companion object {
        // Stockage en mémoire des routes calculées (vehicleId -> RouteDto)
        private val vehicleRoutes = mutableMapOf<Int, RouteDto>()
    }

    @GetMapping
    fun getAll(): List<Map<String, Any?>> {
        val vehicles = vehicleRepo.findAll()
        val latestPositions = posRepo.findLatestPositionsByVehicle()

        return vehicles.map { vehicle ->
            val vehicleId = vehicle.id // Int?

            // Dernière position uniquement si on a un id
            var position: VehiclePosition? = vehicleId?.let { id ->
                latestPositions.find { it.vehicleId == id }
            }

            val currentLat: Double = position?.latitude ?: vehicle.latitude ?: 0.0
            val currentLon: Double = position?.longitude ?: vehicle.longitude ?: 0.0

            // Si pas d'historique mais coords sur le véhicule, créer une position "virtuelle"
            if (position == null && vehicleId != null && vehicle.latitude != null && vehicle.longitude != null) {
                position = VehiclePosition(
                    vehicleId = vehicleId,
                    latitude = vehicle.latitude!!,
                    longitude = vehicle.longitude!!
                )
            }

            mapOf(
                "id" to (vehicleId ?: 0),
                "licensePlate" to (vehicle.licensePlate ?: ""),
                "radioName" to (vehicle.radioName ?: ""),
                "status" to (vehicle.status ?: ""),
                "availability" to (vehicle.availability ?: false),
                "waterCapacity" to (vehicle.waterCapacity ?: 0),
                "porteeEchelle" to (vehicle.porteeEchelle ?: 0),
                "estMedicalise" to (vehicle.estMedicalise ?: false),
                "placesAssis" to (vehicle.placesAssis ?: 0),
                "height" to (vehicle.height ?: 0.0),
                "weight" to (vehicle.weight ?: 0.0),
                "barracksId" to vehicle.barracksId,   // ok car Any?
                "latitude" to currentLat,
                "longitude" to currentLon,
                "lastPosition" to position           // VehiclePosition? (ok car Any?)
            )
        }
    }

    @GetMapping("/raw")
    fun getAllRaw() = vehicleRepo.findAll()

    @GetMapping("/with-positions")
    fun getAllWithPositions(): List<Map<String, Any?>> = getAll()

    @GetMapping("/available")
    fun getAvailable() = vehicleRepo.findByAvailability(true)

    // --- Méthode create ---
    @PostMapping
    fun create(@jakarta.validation.Valid @RequestBody dto: CreateVehicleDto): ResponseEntity<Any> {
        val barracks = barracksRepo.findById(dto.barracksId).orElse(null)
            ?: return ResponseEntity.badRequest().body("Barracks not found")

        val vehicle = Vehicle(
            barracksId = barracks.id,
            licensePlate = dto.licensePlate,
            radioName = dto.radioName,
            waterCapacity = dto.waterCapacity,
            porteeEchelle = dto.porteeEchelle,
            estMedicalise = dto.estMedicalise,
            placesAssis = dto.placesAssis,
            height = dto.height,
            weight = dto.weight,
            status = "CASERNE",
            availability = true,
            latitude = barracks.latitude,
            longitude = barracks.longitude
        )

        // 1. Sauvegarde initiale
        val savedVehicle = vehicleRepo.save(vehicle)
        
        // 2. Création position initiale (Historique)
        if (savedVehicle.id != null) {
            val initialPosition = VehiclePosition(
                vehicleId = savedVehicle.id!!,
                latitude = barracks.latitude,
                longitude = barracks.longitude,
                timestamp = LocalDateTime.now()
            )
            posRepo.save(initialPosition)
        }

        // 3. Notification WebSocket
        messagingTemplate.convertAndSend("/topic/vehicles-update", savedVehicle)

        println("[POST] createVehicle id=${savedVehicle.id}")

        return ResponseEntity.ok(savedVehicle)
    }

    @DeleteMapping("/{id}")
    fun deleteVehicle(@PathVariable id: Int): ResponseEntity<Void> {
        return if (vehicleRepo.existsById(id)) {
            try {
                vehicleRepo.deleteById(id)
                // Optionnel : Notifier la suppression
                messagingTemplate.convertAndSend("/topic/vehicles-delete", id)
                ResponseEntity.noContent().build()
            } catch (e: Exception) {
                ResponseEntity.status(HttpStatus.CONFLICT).build()
            }
        } else {
            ResponseEntity.notFound().build()
        }
    }

    // --- CORRECTION ICI (Ajout WebSocket dans updatePosition) ---
    @PostMapping("/{id}/position")
    fun updatePosition(@PathVariable id: Int, @RequestBody pos: VehiclePosition): VehiclePosition {
        val vehicle = vehicleRepo.findById(id).orElseThrow()

        // 1. Sauvegarder historique
        val newPos = VehiclePosition(
            vehicleId = vehicle.id!!,
            latitude = pos.latitude,
            longitude = pos.longitude,
            timestamp = LocalDateTime.now()
        )
        val savedPos = posRepo.save(newPos)

        // 2. Mettre à jour véhicule
        vehicle.latitude = pos.latitude
        vehicle.longitude = pos.longitude
        val savedVehicle = vehicleRepo.save(vehicle)

        // 3. 🚨 Notifier le Front (C'est ce qui permet le déplacement en temps réel)
        messagingTemplate.convertAndSend("/topic/vehicles-update", savedVehicle)

        return savedPos
    }

    @PutMapping("/{id}/state")
    fun updateState(@PathVariable id: Int, @RequestBody data: Map<String, Any>): Vehicle {
        val v = vehicleRepo.findById(id).orElseThrow()
        
        if (data.containsKey("status")) v.status = data["status"] as String
        if (data.containsKey("availability")) v.availability = data["availability"] as Boolean
        
        val savedVehicle = vehicleRepo.save(v)

        messagingTemplate.convertAndSend("/topic/vehicles-update", savedVehicle)
        
        return savedVehicle
    }

    @GetMapping("/{id}/equipment")
    fun getEquipment(@PathVariable id: Int): List<MaterielEmbarque> {
        return materielRepo.findByVehicleId(id)
    }

    @PostMapping("/{id}/equipment")
    fun addEquipment(@PathVariable id: Int, @RequestBody mat: MaterielEmbarque): Any {
        val v = vehicleRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build<Void>()

        mat.vehicle = v
        return materielRepo.save(mat)
    }

    // Get all vehicle positions
    @GetMapping("/positions")
    fun getAllPositions(): List<VehiclePosition> {
        return posRepo.findAll()
    }

    // Get latest positions per vehicle
    @GetMapping("/positions/latest")
    fun getLatestPositions(): List<VehiclePosition> {
        return posRepo.findLatestPositionsByVehicle()
    }

    // Position history for a vehicle
    @GetMapping("/{id}/positions")
    fun getVehiclePositions(@PathVariable id: Int): List<VehiclePosition> {
        return posRepo.findByVehicleIdOrderByTimestampDesc(id)
    }

    // Initialize positions from current coordinates
    @PostMapping("/init-positions")
    fun initializePositions(): ResponseEntity<Map<String, Any>> {
        val vehicles = vehicleRepo.findAll()
        var count = 0

        for (vehicle in vehicles) {
            if (vehicle.latitude != null && vehicle.longitude != null && vehicle.id != null) {
                val position = VehiclePosition(
                    vehicleId = vehicle.id!!,
                    latitude = vehicle.latitude!!,
                    longitude = vehicle.longitude!!
                )
                posRepo.save(position)
                count++
            }
        }

        return ResponseEntity.ok(
            mapOf(
                "message" to "Positions initialized",
                "count" to count
            )
        )
    }

    // Update vehicle coordinates directly
    @PutMapping("/{id}/coordinates")
    fun updateCoordinates(@PathVariable id: Int, @RequestBody coords: Map<String, Double>): ResponseEntity<Any> {
        val vehicle = vehicleRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()

        val latitude = coords["latitude"] ?: return ResponseEntity.badRequest().body("Missing latitude")
        val longitude = coords["longitude"] ?: return ResponseEntity.badRequest().body("Missing longitude")

        vehicle.latitude = latitude
        vehicle.longitude = longitude
        val savedVehicle = vehicleRepo.save(vehicle)

        val position = VehiclePosition(
            vehicleId = vehicle.id!!,
            latitude = latitude,
            longitude = longitude
        )
        posRepo.save(position)

        return ResponseEntity.ok(
            mapOf(
                "message" to "Coordinates updated",
                "vehicle" to savedVehicle,
                "newLatitude" to latitude,
                "newLongitude" to longitude
            )
        )
    }

    // ========== ROUTE MANAGEMENT ==========

    /**
     * Enregistre une route calculée pour un véhicule
     * La route est calculée par le frontend avec Google Maps
     */
    @PostMapping("/{id}/route")
    fun setVehicleRoute(@PathVariable id: Int, @RequestBody route: RouteDto): ResponseEntity<Any> {
        val vehicle = vehicleRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()

        // Stocker la route en mémoire
        vehicleRoutes[id] = route
        
        println("🛣️ Route reçue pour véhicule $id: ${route.waypoints.size} points, ${route.distanceMeters}m, ${route.durationSeconds}s")
        
        return ResponseEntity.ok(mapOf(
            "message" to "Route enregistrée",
            "vehicleId" to id,
            "waypointsCount" to route.waypoints.size,
            "distanceMeters" to route.distanceMeters,
            "durationSeconds" to route.durationSeconds
        ))
    }

    /**
     * Récupère la route calculée pour un véhicule
     * Utilisé par la simulation Java pour suivre l'itinéraire
     */
    @GetMapping("/{id}/route")
    fun getVehicleRoute(@PathVariable id: Int): ResponseEntity<Any> {
        val route = vehicleRoutes[id]
            ?: return ResponseEntity.notFound().build()
        
        return ResponseEntity.ok(route)
    }

    /**
     * Supprime la route d'un véhicule (fin de mission)
     */
    @DeleteMapping("/{id}/route")
    fun deleteVehicleRoute(@PathVariable id: Int): ResponseEntity<Void> {
        vehicleRoutes.remove(id)
        println("🗑️ Route supprimée pour véhicule $id")
        return ResponseEntity.noContent().build()
    }
}
