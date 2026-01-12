package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*

@RestController
@RequestMapping("/api/infrastructure")
@org.springframework.validation.annotation.Validated
class InfrastructureController(
    private val pointEauRepo: PointEauRepository,
    private val obstacleRepo: ObstacleVoirieRepository,
    private val lieuRisqueRepo: LieuRisqueRepository,
    private val barracksRepo: BarracksRepository,
    private val hopitalRepo: HopitalRepository
) {

    // --- Points d'eau ---
    @GetMapping("/points-eau")
    fun getPointsEau() = pointEauRepo.findAll()

    @PostMapping("/points-eau")
    fun createPointEau(@RequestBody p: PointEau) = pointEauRepo.save(p)

    // --- Obstacles ---
    @GetMapping("/obstacles")
    fun getObstacles() = obstacleRepo.findAll()

    @PostMapping("/obstacles")
    fun createObstacle(@RequestBody o: ObstacleVoirie) = obstacleRepo.save(o)

    // --- Lieux à Risque ---
    @GetMapping("/lieux-risques")
    fun getLieuxRisques() = lieuRisqueRepo.findAll()

    @PostMapping("/lieux-risques")
    fun createLieuRisque(@RequestBody l: LieuRisque) = lieuRisqueRepo.save(l)

    // --- Barracks ---
    @GetMapping("/barracks")
    fun getBarracks() = barracksRepo.findAll()

    @PostMapping("/barracks")
    fun createBarracks(@RequestBody barracks: Barracks): Barracks {
        return barracksRepo.save(barracks)
    }

    @PutMapping("/barracks/{id}")
    fun updateBarracks(@PathVariable id: Int, @RequestBody barracks: Barracks): ResponseEntity<Barracks> {
        return if (barracksRepo.existsById(id)) {
            val updated = barracks.copy(id = id)
            ResponseEntity.ok(barracksRepo.save(updated))
        } else {
            ResponseEntity.notFound().build()
        }
    }

    @DeleteMapping("/barracks/{id}")
    fun deleteBarracks(@PathVariable id: Int): ResponseEntity<Void> {
        return if (barracksRepo.existsById(id)) {
            try {
                barracksRepo.deleteById(id)
                ResponseEntity.noContent().build()
            } catch (e: Exception) {
                ResponseEntity.status(HttpStatus.CONFLICT).build()
            }
        } else {
            ResponseEntity.notFound().build()
        }
    }

    // --- Hospitals (Read-only for Frontend) ---
    @GetMapping("/hopitaux")
    fun getHopitaux() = hopitalRepo.findAll()
}