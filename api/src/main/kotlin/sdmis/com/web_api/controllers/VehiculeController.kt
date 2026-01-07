package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*
import sdmis.com.web_api.dtos.CreateVehiculeDto
import java.time.LocalDateTime

@RestController
@RequestMapping("/api/vehicules")
@CrossOrigin(
    origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"],
    allowCredentials = "true"
)
class VehiculeController(
    private val vehiculeRepo: VehiculeRepository,
    private val caserneRepo: CaserneRepository,
    private val posRepo: VehiculePositionRepository,
    private val materielRepo: MaterielEmbarqueRepository
) {

    @GetMapping
    fun getAll(): List<Map<String, Any?>> {
        val vehicules = vehiculeRepo.findAll()
        val latestPositions = posRepo.findLatestPositionsByVehicle()

        return vehicules.map { vehicule ->
            val vehiculeId = vehicule.id // Int?

            // Dernière position uniquement si on a un id
            var position: VehiculePosition? = vehiculeId?.let { id ->
                latestPositions.find { it.vehiculeId == id }
            }

            val currentLat: Double = position?.latitude ?: vehicule.latitude ?: 0.0
            val currentLon: Double = position?.longitude ?: vehicule.longitude ?: 0.0

            // Si pas d'historique mais coords sur le véhicule, créer une position "virtuelle"
            if (position == null && vehiculeId != null && vehicule.latitude != null && vehicule.longitude != null) {
                position = VehiculePosition(
                    vehiculeId = vehiculeId,
                    latitude = vehicule.latitude!!,
                    longitude = vehicule.longitude!!
                )
            }

            mapOf(
                "id" to (vehiculeId ?: 0),
                "immatriculation" to (vehicule.immatriculation ?: ""),
                "nomRadio" to (vehicule.nomRadio ?: ""),
                "statut" to (vehicule.statut ?: ""),
                "disponibilite" to (vehicule.disponibilite ?: false),
                "capaciteEau" to (vehicule.capaciteEau ?: 0),
                "porteeEchelle" to (vehicule.porteeEchelle ?: 0),
                "estMedicalise" to (vehicule.estMedicalise ?: false),
                "placesAssis" to (vehicule.placesAssis ?: 0),
                "hauteur" to (vehicule.hauteur ?: 0.0),
                "poids" to (vehicule.poids ?: 0.0),
                "caserneId" to vehicule.caserneId,   // ok car Any?
                "latitude" to currentLat,
                "longitude" to currentLon,
                "lastPosition" to position           // VehiculePosition? (ok car Any?)
            )
        }
    }

    @GetMapping("/raw")
    fun getAllRaw() = vehiculeRepo.findAll()

    @GetMapping("/with-positions")
    fun getAllWithPositions(): List<Map<String, Any?>> = getAll()

    @GetMapping("/disponibles")
    fun getDisponibles() = vehiculeRepo.findByDisponibilite(true)

    // Créer un nouveau véhicule
    @PostMapping
    fun create(@RequestBody dto: CreateVehiculeDto): ResponseEntity<Any> {
        val caserne = caserneRepo.findById(dto.caserne_id).orElse(null)
            ?: return ResponseEntity.badRequest().body("Caserne inconnue")

        val vehicule = Vehicule(
            caserneId = caserne.id,
            immatriculation = dto.immatriculation,
            nomRadio = dto.nom_radio,
            capaciteEau = dto.capacite_eau
            // Mapper les autres champs si besoin
        )

        return ResponseEntity.ok(vehiculeRepo.save(vehicule))
    }

    @DeleteMapping("/{id}")
    fun deleteVehicule(@PathVariable id: Int): ResponseEntity<Void> {
        return if (vehiculeRepo.existsById(id)) {
            try {
                vehiculeRepo.deleteById(id)
                ResponseEntity.noContent().build()
            } catch (e: Exception) {
                ResponseEntity.status(HttpStatus.CONFLICT).build()
            }
        } else {
            ResponseEntity.notFound().build()
        }
    }

    @PostMapping("/{id}/position")
    fun updatePosition(@PathVariable id: Int, @RequestBody pos: VehiculePosition): VehiculePosition {
        val vehicule = vehiculeRepo.findById(id).orElseThrow()

        val newPos = VehiculePosition(
            vehiculeId = vehicule.id!!,
            latitude = pos.latitude,
            longitude = pos.longitude,
            timestamp = LocalDateTime.now()
        )
        val savedPos = posRepo.save(newPos)

        // Mettre à jour aussi les coordonnées du véhicule
        vehicule.latitude = pos.latitude
        vehicule.longitude = pos.longitude
        vehiculeRepo.save(vehicule)

        return savedPos
    }

    @PutMapping("/{id}/etat")
    fun updateEtat(@PathVariable id: Int, @RequestBody data: Map<String, Any>): Vehicule {
        val v = vehiculeRepo.findById(id).orElseThrow()
        if (data.containsKey("statut")) v.statut = data["statut"] as String
        if (data.containsKey("disponibilite")) v.disponibilite = data["disponibilite"] as Boolean
        return vehiculeRepo.save(v)
    }

    @GetMapping("/{id}/materiel")
    fun getMateriel(@PathVariable id: Int): List<MaterielEmbarque> {
        return materielRepo.findByVehiculeId(id)
    }

    @PostMapping("/{id}/materiel")
    fun addMateriel(@PathVariable id: Int, @RequestBody mat: MaterielEmbarque): Any {
        val v = vehiculeRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build<Void>()

        mat.vehicule = v
        return materielRepo.save(mat)
    }

    // Récupérer toutes les positions des véhicules
    @GetMapping("/positions")
    fun getAllPositions(): List<VehiculePosition> {
        return posRepo.findAll()
    }

    // Récupérer les dernières positions par véhicule
    @GetMapping("/positions/latest")
    fun getLatestPositions(): List<VehiculePosition> {
        return posRepo.findLatestPositionsByVehicle()
    }

    // Historique des positions d'un véhicule
    @GetMapping("/{id}/positions")
    fun getVehiclePositions(@PathVariable id: Int): List<VehiculePosition> {
        return posRepo.findByVehiculeIdOrderByTimestampDesc(id)
    }

    // Initialiser les positions depuis les coordonnées actuelles
    @PostMapping("/init-positions")
    fun initializePositions(): ResponseEntity<Map<String, Any>> {
        val vehicules = vehiculeRepo.findAll()
        var count = 0

        for (vehicule in vehicules) {
            if (vehicule.latitude != null && vehicule.longitude != null && vehicule.id != null) {
                val position = VehiculePosition(
                    vehiculeId = vehicule.id!!,
                    latitude = vehicule.latitude!!,
                    longitude = vehicule.longitude!!
                )
                posRepo.save(position)
                count++
            }
        }

        return ResponseEntity.ok(
            mapOf(
                "message" to "Positions initialisées",
                "count" to count
            )
        )
    }

    // Mettre à jour directement les coordonnées d'un véhicule
    @PutMapping("/{id}/coordinates")
    fun updateCoordinates(@PathVariable id: Int, @RequestBody coords: Map<String, Double>): ResponseEntity<Any> {
        val vehicule = vehiculeRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()

        val latitude = coords["latitude"] ?: return ResponseEntity.badRequest().body("Latitude manquante")
        val longitude = coords["longitude"] ?: return ResponseEntity.badRequest().body("Longitude manquante")

        vehicule.latitude = latitude
        vehicule.longitude = longitude
        val savedVehicule = vehiculeRepo.save(vehicule)

        val position = VehiculePosition(
            vehiculeId = vehicule.id!!,
            latitude = latitude,
            longitude = longitude
        )
        posRepo.save(position)

        return ResponseEntity.ok(
            mapOf(
                "message" to "Coordonnées mises à jour",
                "vehicule" to savedVehicule,
                "newLatitude" to latitude,
                "newLongitude" to longitude
            )
        )
    }
}
