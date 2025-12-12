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
class VehiculeController(
    private val vehiculeRepo: VehiculeRepository,
    private val caserneRepo: CaserneRepository,
    private val posRepo: VehiculePositionRepository,
    private val materielRepo: MaterielEmbarqueRepository
) {

    @GetMapping
    fun getAll() = vehiculeRepo.findAll()

    @GetMapping("/disponibles")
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

        val newPos = VehiculePosition(
            vehiculeId = vehicule.id!!,
            latitude = pos.latitude,
            longitude = pos.longitude,
            timestamp = LocalDateTime.now()
        )
        return posRepo.save(newPos)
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

}