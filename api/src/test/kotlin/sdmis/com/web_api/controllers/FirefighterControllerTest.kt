package sdmis.com.web_api.controllers

import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mock
import org.mockito.junit.jupiter.MockitoExtension
import org.mockito.kotlin.*
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.Firefighter
import sdmis.com.web_api.models.Barracks
import sdmis.com.web_api.repositories.FirefighterRepository
import sdmis.com.web_api.repositories.BarracksRepository
import sdmis.com.web_api.services.ProfilePictureService
import java.util.*
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

@ExtendWith(MockitoExtension::class)
class FirefighterControllerTest {
    @Mock
    private lateinit var firefighterRepo: FirefighterRepository

    @Mock
    private lateinit var barracksRepo: BarracksRepository

    @Mock
    private lateinit var profilePictureService: ProfilePictureService

    private lateinit var controller: FirefighterController

    private val testBarracks = Barracks(
        id = 1,
        name = "Caserne Lyon Centre",
        latitude = 45.75,
        longitude = 4.85,
        parkingCapacity = 10
    )

    private val testFirefighter = Firefighter(
        id = 1,
        username = "jdupont",
        firstName = "Jean",
        surname = "Dupont",
        role = "FIREFIGHTER",
        barracks = testBarracks
    )

    @BeforeEach
    fun setUp() {
        controller = FirefighterController(firefighterRepo, barracksRepo, profilePictureService)
    }

    // ===================== GET ALL FIREFIGHTERS =====================

    @Test
    fun `getAllFirefighters returns empty list when no firefighters exist`() {
        whenever(firefighterRepo.findAll()).thenReturn(emptyList())

        val result = controller.getAllFirefighters()

        assertEquals(0, result.size)
        verify(firefighterRepo).findAll()
    }

    @Test
    fun `getAllFirefighters returns list of firefighters with barracks info`() {
        val firefighters = listOf(testFirefighter)
        whenever(firefighterRepo.findAll()).thenReturn(firefighters)

        val result = controller.getAllFirefighters()

        assertEquals(1, result.size)
        val ff = result[0]
        assertEquals(1, ff["id"])
        assertEquals("jdupont", ff["username"])
        assertEquals("Jean", ff["firstName"])
        assertEquals("Dupont", ff["surname"])
        assertEquals("FIREFIGHTER", ff["role"])
        
        @Suppress("UNCHECKED_CAST")
        val barracks = ff["barracks"] as Map<String, Any?>
        assertEquals(1, barracks["id"])
        assertEquals("Caserne Lyon Centre", barracks["name"])
    }

    @Test
    fun `getAllFirefighters handles firefighter without barracks`() {
        val ffWithoutBarracks = Firefighter(
            id = 2,
            username = "mmartin",
            firstName = "Marie",
            surname = "Martin",
            role = "ADMIN",
            barracks = null
        )
        whenever(firefighterRepo.findAll()).thenReturn(listOf(ffWithoutBarracks))

        val result = controller.getAllFirefighters()

        assertEquals(1, result.size)
        assertNull(result[0]["barracks"])
    }

    // ===================== GET FIREFIGHTER BY ID =====================

    @Test
    fun `getFirefighterById returns firefighter when found`() {
        whenever(firefighterRepo.findById(1)).thenReturn(Optional.of(testFirefighter))

        val response = controller.getFirefighterById(1)

        assertEquals(HttpStatus.OK, response.statusCode)
        assertNotNull(response.body)
        assertEquals(1, response.body!!["id"])
        assertEquals("jdupont", response.body!!["username"])
    }

    @Test
    fun `getFirefighterById returns 404 when not found`() {
        whenever(firefighterRepo.findById(999)).thenReturn(Optional.empty())

        val response = controller.getFirefighterById(999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    // ===================== CREATE FIREFIGHTER =====================

    @Test
    fun `createFirefighter creates and returns firefighter`() {
        val dto = CreateFirefighterDto(
            username = "nnouveau",
            firstName = "Nicolas",
            surname = "Nouveau",
            barracksId = 1,
            role = "FIREFIGHTER"
        )
        val savedFirefighter = Firefighter(
            id = 2,
            username = "nnouveau",
            firstName = "Nicolas",
            surname = "Nouveau",
            role = "FIREFIGHTER",
            barracks = testBarracks
        )

        whenever(firefighterRepo.findByUsername("nnouveau")).thenReturn(null)
        whenever(barracksRepo.findById(1)).thenReturn(Optional.of(testBarracks))
        whenever(firefighterRepo.save(any<Firefighter>())).thenReturn(savedFirefighter)

        val response = controller.createFirefighter(dto)

        assertEquals(HttpStatus.OK, response.statusCode)
        @Suppress("UNCHECKED_CAST")
        val body = response.body as Map<String, Any?>
        assertEquals(2, body["id"])
        assertEquals("nnouveau", body["username"])
    }

    @Test
    fun `createFirefighter returns 400 when username already exists`() {
        val dto = CreateFirefighterDto(
            username = "jdupont",
            firstName = "Jacques",
            surname = "Dupont",
            barracksId = 1
        )

        whenever(firefighterRepo.findByUsername("jdupont")).thenReturn(testFirefighter)

        val response = controller.createFirefighter(dto)

        assertEquals(HttpStatus.BAD_REQUEST, response.statusCode)
        assertEquals("Username already exists", response.body)
    }

    @Test
    fun `createFirefighter works without barracksId`() {
        val dto = CreateFirefighterDto(
            username = "sansbase",
            firstName = "Sans",
            surname = "Base",
            barracksId = null
        )
        val savedFirefighter = Firefighter(
            id = 3,
            username = "sansbase",
            firstName = "Sans",
            surname = "Base",
            role = "FIREFIGHTER",
            barracks = null
        )

        whenever(firefighterRepo.findByUsername("sansbase")).thenReturn(null)
        whenever(firefighterRepo.save(any<Firefighter>())).thenReturn(savedFirefighter)

        val response = controller.createFirefighter(dto)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(barracksRepo, never()).findById(any())
    }

    // ===================== UPDATE FIREFIGHTER =====================

    @Test
    fun `updateFirefighter returns 404 when not found`() {
        val dto = UpdateFirefighterDto(firstName = "Updated", surname = null, barracksId = null)
        whenever(firefighterRepo.findById(999)).thenReturn(Optional.empty())

        val response = controller.updateFirefighter(999, dto)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `updateFirefighter updates and returns firefighter`() {
        val dto = UpdateFirefighterDto(firstName = "Jean-Pierre", surname = "Dupont-Martin", barracksId = null)
        val updatedFirefighter = testFirefighter.copy(firstName = "Jean-Pierre", surname = "Dupont-Martin")

        whenever(firefighterRepo.findById(1)).thenReturn(Optional.of(testFirefighter))
        whenever(firefighterRepo.save(any<Firefighter>())).thenReturn(updatedFirefighter)

        val response = controller.updateFirefighter(1, dto)

        assertEquals(HttpStatus.OK, response.statusCode)
        assertEquals("Jean-Pierre", response.body!!["firstName"])
        assertEquals("Dupont-Martin", response.body!!["surname"])
    }

    @Test
    fun `updateFirefighter updates barracks when provided`() {
        val newBarracks = Barracks(id = 2, name = "Caserne Lyon Nord", latitude = 45.80, longitude = 4.90)
        val dto = UpdateFirefighterDto(firstName = null, surname = null, barracksId = 2)

        whenever(firefighterRepo.findById(1)).thenReturn(Optional.of(testFirefighter))
        whenever(barracksRepo.findById(2)).thenReturn(Optional.of(newBarracks))
        whenever(firefighterRepo.save(any<Firefighter>())).thenAnswer { it.arguments[0] }

        val response = controller.updateFirefighter(1, dto)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(barracksRepo).findById(2)
    }

    // ===================== DELETE FIREFIGHTER =====================

    @Test
    fun `deleteFirefighter returns 404 when not found`() {
        whenever(firefighterRepo.existsById(999)).thenReturn(false)

        val response = controller.deleteFirefighter(999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `deleteFirefighter deletes and returns 204`() {
        whenever(firefighterRepo.existsById(1)).thenReturn(true)
        doNothing().whenever(firefighterRepo).deleteById(1)

        val response = controller.deleteFirefighter(1)

        assertEquals(HttpStatus.NO_CONTENT, response.statusCode)
        verify(firefighterRepo).deleteById(1)
    }

    @Test
    fun `deleteFirefighter returns 409 on conflict`() {
        whenever(firefighterRepo.existsById(1)).thenReturn(true)
        doThrow(RuntimeException("Constraint violation")).whenever(firefighterRepo).deleteById(1)

        val response = controller.deleteFirefighter(1)

        assertEquals(HttpStatus.CONFLICT, response.statusCode)
    }
}
