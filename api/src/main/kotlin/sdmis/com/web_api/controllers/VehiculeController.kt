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
@CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"])
class VehiculeController(
    private val vehiculeRepo: VehiculeRepository,
    private val caserneRepo: CaserneRepository,
    private val posRepo: VehiculePositionRepository,
    private val materielRepo: MaterielEmbarqueRepository
) {

    @GetMapping
    @CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"], allowCredentials = "true")
    fun getAll(): List<Map<String, Any>> {
        val vehicules = vehiculeRepo.findAll()
        val latestPositions = posRepo.findLatestPositionsByVehicle()
        
        return vehicules.map { vehicule ->
            // Chercher la dernière position dans l'historique
            var position = latestPositions.find { it.vehiculeId == vehicule.id }
            
            // Utiliser la dernière position si disponible, sinon les coordonnées du véhicule
            val currentLat: Any = position?.latitude ?: vehicule.latitude ?: 0.0
            val currentLon: Any = position?.longitude ?: vehicule.longitude ?: 0.0
            
            // Si pas de position dans l'historique, créer une position virtuelle depuis les coordonnées du véhicule
            if (position == null && vehicule.latitude != null && vehicule.longitude != null) {
                position = VehiculePosition(
                    vehiculeId = vehicule.id!!,
                    latitude = vehicule.latitude!!,
                    longitude = vehicule.longitude!!
                )
            }
            
            mapOf(
                "id" to (vehicule.id ?: 0),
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
                "caserne" to (vehicule.caserne ?: mapOf<String, Any>()),
                "latitude" to currentLat,
                "longitude" to currentLon,
                "lastPosition" to (position ?: mapOf<String, Any>())
            )
        }
    }

    @GetMapping("/raw")
    fun getAllRaw() = vehiculeRepo.findAll()

    @GetMapping("/with-positions")
    fun getAllWithPositions(): List<Map<String, Any>> {
        return getAll() // Utilise la même logique
    }

    @GetMapping("/disponibles")
    @CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"], allowCredentials = "true")
    fun getDisponibles() = vehiculeRepo.findByDisponibilite(true)

    // NOUVELLE ROUTE : Créer un nouveau véhicule
    @PostMapping
    fun create(@RequestBody dto: CreateVehiculeDto): ResponseEntity<Any> {
        val caserne = caserneRepo.findById(dto.caserne_id).orElse(null)
            ?: return ResponseEntity.badRequest().body("Caserne inconnue")

        val vehicule = Vehicule(
            caserne = caserne,
            immatriculation = dto.immatriculation,
            nomRadio = dto.nom_radio,
            capaciteEau = dto.capacite_eau
            // Mapper les autres champs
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
                // Probablement lié à une clé étrangère (historique d'intervention existant)
                ResponseEntity.status(HttpStatus.CONFLICT).build()
            }
        } else {
            ResponseEntity.notFound().build()
        }
    }

    @PostMapping("/{id}/position")
    fun updatePosition(@PathVariable id: Int, @RequestBody pos: VehiculePosition): VehiculePosition {
        val vehicule = vehiculeRepo.findById(id).orElseThrow()

        // Sauvegarder dans l'historique des positions
        val newPos = VehiculePosition(
            vehiculeId = vehicule.id!!,
            latitude = pos.latitude,
            longitude = pos.longitude,
            timestamp = LocalDateTime.now()
        )
        val savedPos = posRepo.save(newPos)
        
        // Mettre à jour aussi les coordonnées du véhicule lui-même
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

        // On associe le matériel au véhicule
        mat.vehicule = v
        return materielRepo.save(mat)
    }

    // NOUVELLE ROUTE : Récupérer toutes les positions des véhicules
    @GetMapping("/positions")
    fun getAllPositions(): List<VehiculePosition> {
        return posRepo.findAll()
    }

    // NOUVELLE ROUTE : Récupérer les dernières positions par véhicule
    @GetMapping("/positions/latest")
    fun getLatestPositions(): List<VehiculePosition> {
        return posRepo.findLatestPositionsByVehicle()
    }

    // NOUVELLE ROUTE : Récupérer l'historique des positions d'un véhicule
    @GetMapping("/{id}/positions")
    fun getVehiclePositions(@PathVariable id: Int): List<VehiculePosition> {
        return posRepo.findByVehiculeIdOrderByTimestampDesc(id)
    }

    // ROUTE UTILITAIRE : Initialiser les positions des véhicules depuis leurs coordonnées actuelles
    @PostMapping("/init-positions")
    fun initializePositions(): ResponseEntity<Map<String, Any>> {
        val vehicules = vehiculeRepo.findAll()
        var count = 0
        
        for (vehicule in vehicules) {
            if (vehicule.latitude != null && vehicule.longitude != null) {
                val position = VehiculePosition(
                    vehiculeId = vehicule.id!!,
                    latitude = vehicule.latitude!!,
                    longitude = vehicule.longitude!!
                )
                posRepo.save(position)
                count++
            }
        }
        
        return ResponseEntity.ok(mapOf(
            "message" to "Positions initialisées",
            "count" to count
        ))
    }
    
    // ROUTE DE TEST : Mettre à jour directement les coordonnées d'un véhicule
    @PutMapping("/{id}/coordinates")
    fun updateCoordinates(@PathVariable id: Int, @RequestBody coords: Map<String, Double>): ResponseEntity<Any> {
        val vehicule = vehiculeRepo.findById(id).orElse(null)
            ?: return ResponseEntity.notFound().build()
        
        val latitude = coords["latitude"] ?: return ResponseEntity.badRequest().body("Latitude manquante")
        val longitude = coords["longitude"] ?: return ResponseEntity.badRequest().body("Longitude manquante")
        
        // Mettre à jour les coordonnées du véhicule
        vehicule.latitude = latitude
        vehicule.longitude = longitude
        val savedVehicule = vehiculeRepo.save(vehicule)
        
        // Sauvegarder aussi dans l'historique
        val position = VehiculePosition(
            vehiculeId = vehicule.id!!,
            latitude = latitude,
            longitude = longitude
        )
        posRepo.save(position)
        
        return ResponseEntity.ok(mapOf(
            "message" to "Coordonnées mises à jour",
            "vehicule" to savedVehicule,
            "newLatitude" to latitude,
            "newLongitude" to longitude
        ))
    }

}