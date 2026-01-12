package sdmis.com.web_api.controllers

import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mock
import org.mockito.junit.jupiter.MockitoExtension
import org.mockito.kotlin.*
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*
import java.util.*
import kotlin.test.assertEquals

@ExtendWith(MockitoExtension::class)
class InfrastructureControllerTest {

    @Mock
    private lateinit var pointEauRepo: PointEauRepository

    @Mock
    private lateinit var obstacleRepo: ObstacleVoirieRepository

    @Mock
    private lateinit var lieuRisqueRepo: LieuRisqueRepository

    @Mock
    private lateinit var barracksRepo: BarracksRepository

    @Mock
    private lateinit var hopitalRepo: HopitalRepository

    private lateinit var controller: InfrastructureController

    private val testBarracks = Barracks(
        id = 1,
        name = "Caserne Lyon Centre",
        latitude = 45.75,
        longitude = 4.85,
        parkingCapacity = 10
    )

    private val testPointEau = PointEau(
        id = "PE001",
        latitude = 45.76,
        longitude = 4.86,
        type = "BOUCHE",
        debit = 60
    )

    private val testObstacle = ObstacleVoirie(
        id = "OBS001",
        latitude = 45.77,
        longitude = 4.87,
        type = "PONT",
        valeurLimite = 3.5
    )

    private val testLieuRisque = LieuRisque(
        id = 1,
        nom = "Usine Chimique",
        latitude = 45.78,
        longitude = 4.88,
        type = "SEVESO",
        risqueParticulier = "Risque chimique"
    )

    private val testHopital = Hopital(
        id = 1,
        nom = "Hôpital Edouard Herriot",
        latitude = 45.74,
        longitude = 4.87,
        gereGrandsBrules = true,
        gereTraumatologie = true
    )

    @BeforeEach
    fun setUp() {
        controller = InfrastructureController(
            pointEauRepo,
            obstacleRepo,
            lieuRisqueRepo,
            barracksRepo,
            hopitalRepo
        )
    }

    // ===================== POINTS D'EAU =====================

    @Test
    fun `getPointsEau returns all water points`() {
        whenever(pointEauRepo.findAll()).thenReturn(listOf(testPointEau))

        val result = controller.getPointsEau()

        assertEquals(1, result.size)
        assertEquals("PE001", result[0].id)
        assertEquals("BOUCHE", result[0].type)
    }

    @Test
    fun `createPointEau saves and returns water point`() {
        whenever(pointEauRepo.save(any<PointEau>())).thenReturn(testPointEau)

        val result = controller.createPointEau(testPointEau)

        assertEquals("PE001", result.id)
        verify(pointEauRepo).save(testPointEau)
    }

    // ===================== OBSTACLES =====================

    @Test
    fun `getObstacles returns all obstacles`() {
        whenever(obstacleRepo.findAll()).thenReturn(listOf(testObstacle))

        val result = controller.getObstacles()

        assertEquals(1, result.size)
        assertEquals("OBS001", result[0].id)
        assertEquals("PONT", result[0].type)
    }

    @Test
    fun `createObstacle saves and returns obstacle`() {
        whenever(obstacleRepo.save(any<ObstacleVoirie>())).thenReturn(testObstacle)

        val result = controller.createObstacle(testObstacle)

        assertEquals("OBS001", result.id)
        verify(obstacleRepo).save(testObstacle)
    }

    // ===================== LIEUX À RISQUE =====================

    @Test
    fun `getLieuxRisques returns all risk locations`() {
        whenever(lieuRisqueRepo.findAll()).thenReturn(listOf(testLieuRisque))

        val result = controller.getLieuxRisques()

        assertEquals(1, result.size)
        assertEquals("Usine Chimique", result[0].nom)
        assertEquals("SEVESO", result[0].type)
    }

    @Test
    fun `createLieuRisque saves and returns risk location`() {
        whenever(lieuRisqueRepo.save(any<LieuRisque>())).thenReturn(testLieuRisque)

        val result = controller.createLieuRisque(testLieuRisque)

        assertEquals(1, result.id)
        verify(lieuRisqueRepo).save(testLieuRisque)
    }

    // ===================== BARRACKS =====================

    @Test
    fun `getBarracks returns all barracks`() {
        whenever(barracksRepo.findAll()).thenReturn(listOf(testBarracks))

        val result = controller.getBarracks()

        assertEquals(1, result.size)
        assertEquals("Caserne Lyon Centre", result[0].name)
    }

    @Test
    fun `createBarracks saves and returns barracks`() {
        whenever(barracksRepo.save(any<Barracks>())).thenReturn(testBarracks)

        val result = controller.createBarracks(testBarracks)

        assertEquals(1, result.id)
        assertEquals("Caserne Lyon Centre", result.name)
        verify(barracksRepo).save(testBarracks)
    }

    @Test
    fun `updateBarracks returns 404 when not found`() {
        whenever(barracksRepo.existsById(999)).thenReturn(false)

        val response = controller.updateBarracks(999, testBarracks)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `updateBarracks updates and returns barracks`() {
        val updatedBarracks = testBarracks.copy(name = "Caserne Lyon Nord")
        
        whenever(barracksRepo.existsById(1)).thenReturn(true)
        whenever(barracksRepo.save(any<Barracks>())).thenReturn(updatedBarracks)

        val response = controller.updateBarracks(1, updatedBarracks)

        assertEquals(HttpStatus.OK, response.statusCode)
        assertEquals("Caserne Lyon Nord", response.body?.name)
    }

    @Test
    fun `deleteBarracks returns 404 when not found`() {
        whenever(barracksRepo.existsById(999)).thenReturn(false)

        val response = controller.deleteBarracks(999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `deleteBarracks deletes and returns 204`() {
        whenever(barracksRepo.existsById(1)).thenReturn(true)
        doNothing().whenever(barracksRepo).deleteById(1)

        val response = controller.deleteBarracks(1)

        assertEquals(HttpStatus.NO_CONTENT, response.statusCode)
        verify(barracksRepo).deleteById(1)
    }

    @Test
    fun `deleteBarracks returns 409 on conflict`() {
        whenever(barracksRepo.existsById(1)).thenReturn(true)
        doThrow(RuntimeException("Constraint violation")).whenever(barracksRepo).deleteById(1)

        val response = controller.deleteBarracks(1)

        assertEquals(HttpStatus.CONFLICT, response.statusCode)
    }

    // ===================== HOPITAUX =====================

    @Test
    fun `getHopitaux returns all hospitals`() {
        whenever(hopitalRepo.findAll()).thenReturn(listOf(testHopital))

        val result = controller.getHopitaux()

        assertEquals(1, result.size)
        assertEquals("Hôpital Edouard Herriot", result[0].nom)
        assertEquals(true, result[0].gereGrandsBrules)
    }
}
