package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*

@RestController
@RequestMapping("/api/infrastructure")
class InfrastructureController(
    private val pointEauRepo: PointEauRepository,
    private val obstacleRepo: ObstacleVoirieRepository,
    private val lieuRisqueRepo: LieuRisqueRepository,
    private val caserneRepo: CaserneRepository,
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

    // --- Casernes & Hôpitaux (Lecture seule pour le Front souvent) ---
    @GetMapping("/casernes")
    fun getCasernes() = caserneRepo.findAll()

    @GetMapping("/hopitaux")
    fun getHopitaux() = hopitalRepo.findAll()
}