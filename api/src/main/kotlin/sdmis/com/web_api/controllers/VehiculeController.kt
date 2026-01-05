package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.Vehicule
import sdmis.com.web_api.models.VehiculePosition
import sdmis.com.web_api.repositories.VehiculeRepository
import sdmis.com.web_api.repositories.VehiculePositionRepository
import java.time.LocalDateTime

@RestController
@RequestMapping("/api/vehicules")
@CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"])
class VehiculeController(
    private val vehiculeRepo: VehiculeRepository,
    private val posRepo: VehiculePositionRepository
) {

    @GetMapping
    @CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"], allowCredentials = "true")
    fun getAll() = vehiculeRepo.findAll()

    @GetMapping("/disponibles")
    @CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"], allowCredentials = "true")
    fun getDisponibles() = vehiculeRepo.findByDisponibilite(true)

    // NOUVELLE ROUTE : Créer un nouveau véhicule
    @PostMapping
    fun createVehicule(@RequestBody vehicule: Vehicule): ResponseEntity<Vehicule> {
        val saved = vehiculeRepo.save(vehicule)
        return ResponseEntity.status(HttpStatus.CREATED).body(saved)
    }

    // NOUVELLE ROUTE : Supprimer un véhicule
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
}