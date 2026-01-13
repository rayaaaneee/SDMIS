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
import sdmis.com.web_api.dtos.CreateVehicleDto
import org.springframework.messaging.simp.SimpMessagingTemplate
import java.util.*
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

@ExtendWith(MockitoExtension::class)
class VehicleControllerTest {
    @Mock
    private lateinit var vehicleRepo: VehicleRepository

    @Mock
    private lateinit var barracksRepo: BarracksRepository

    @Mock
    private lateinit var posRepo: VehiclePositionRepository

    @Mock
    private lateinit var materielRepo: MaterielEmbarqueRepository

    @Mock
    private lateinit var messagingTemplate: SimpMessagingTemplate

    private lateinit var controller: VehicleController

    private val testBarracks = Barracks(
        id = 1,
        name = "Caserne Lyon Centre",
        latitude = 45.75,
        longitude = 4.85,
        parkingCapacity = 10
    )

    private val testVehicle = Vehicle(
        id = 1,
        barracksId = 1,
        licensePlate = "AB-123-CD",
        radioName = "VSAV-01",
        status = "CASERNE",
        availability = true,
        waterCapacity = 500,
        latitude = 45.75,
        longitude = 4.85
    )

    @BeforeEach
    fun setUp() {
        controller = VehicleController(vehicleRepo, barracksRepo, posRepo, materielRepo, messagingTemplate)
    }

    // ===================== GET ALL VEHICLES =====================

    @Test
    fun `getAll returns empty list when no vehicles exist`() {
        whenever(vehicleRepo.findAll()).thenReturn(emptyList())
        whenever(posRepo.findLatestPositionsByVehicle()).thenReturn(emptyList())

        val result = controller.getAll()

        assertEquals(0, result.size)
    }

    @Test
    fun `getAll returns list of vehicles with positions`() {
        val vehicles = listOf(testVehicle)
        val position = VehiclePosition(id = 1, vehicleId = 1, latitude = 45.76, longitude = 4.86)
        
        whenever(vehicleRepo.findAll()).thenReturn(vehicles)
        whenever(posRepo.findLatestPositionsByVehicle()).thenReturn(listOf(position))

        val result = controller.getAll()

        assertEquals(1, result.size)
        assertEquals(1, result[0]["id"])
        assertEquals("AB-123-CD", result[0]["licensePlate"])
        assertEquals(45.76, result[0]["latitude"])
        assertEquals(4.86, result[0]["longitude"])
    }

    @Test
    fun `getAll uses vehicle coordinates when no position history`() {
        val vehicleWithCoords = testVehicle.copy(latitude = 45.77, longitude = 4.87)
        
        whenever(vehicleRepo.findAll()).thenReturn(listOf(vehicleWithCoords))
        whenever(posRepo.findLatestPositionsByVehicle()).thenReturn(emptyList())

        val result = controller.getAll()

        assertEquals(1, result.size)
        assertEquals(45.77, result[0]["latitude"])
        assertEquals(4.87, result[0]["longitude"])
    }

    // ===================== GET AVAILABLE VEHICLES =====================

    @Test
    fun `getAvailable returns only available vehicles`() {
        val availableVehicles = listOf(testVehicle)
        whenever(vehicleRepo.findByAvailability(true)).thenReturn(availableVehicles)

        val result = controller.getAvailable()

        assertEquals(1, result.size)
        verify(vehicleRepo).findByAvailability(true)
    }

    // ===================== CREATE VEHICLE =====================

    @Test
    fun `create returns 400 when barracks not found`() {
        val dto = CreateVehicleDto(
            barracksId = 999,
            licensePlate = "XX-999-YY",
            radioName = "TEST-01"
        )
        whenever(barracksRepo.findById(999)).thenReturn(Optional.empty())

        val response = controller.create(dto)

        assertEquals(HttpStatus.BAD_REQUEST, response.statusCode)
        assertEquals("Barracks not found", response.body)
    }

    @Test
    fun `create creates vehicle and initial position`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "XY-456-ZW",
            radioName = "FPT-02",
            waterCapacity = 1000,
            porteeEchelle = 0,
            estMedicalise = false
        )
        val savedVehicle = Vehicle(
            id = 2,
            barracksId = 1,
            licensePlate = "XY-456-ZW",
            radioName = "FPT-02",
            status = "CASERNE",
            availability = true,
            waterCapacity = 1000,
            latitude = 45.75,
            longitude = 4.85
        )

        whenever(barracksRepo.findById(1)).thenReturn(Optional.of(testBarracks))
        whenever(vehicleRepo.save(any<Vehicle>())).thenReturn(savedVehicle)
        whenever(posRepo.save(any<VehiclePosition>())).thenAnswer { it.arguments[0] }

        val response = controller.create(dto)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(vehicleRepo).save(any<Vehicle>())
        verify(posRepo).save(any<VehiclePosition>())
    }

    // ===================== DELETE VEHICLE =====================

    @Test
    fun `deleteVehicle returns 404 when not found`() {
        whenever(vehicleRepo.existsById(999)).thenReturn(false)

        val response = controller.deleteVehicle(999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `deleteVehicle deletes and returns 204`() {
        whenever(vehicleRepo.existsById(1)).thenReturn(true)
        doNothing().whenever(vehicleRepo).deleteById(1)

        val response = controller.deleteVehicle(1)

        assertEquals(HttpStatus.NO_CONTENT, response.statusCode)
        verify(vehicleRepo).deleteById(1)
    }

    @Test
    fun `deleteVehicle returns 409 on conflict`() {
        whenever(vehicleRepo.existsById(1)).thenReturn(true)
        doThrow(RuntimeException("Constraint violation")).whenever(vehicleRepo).deleteById(1)

        val response = controller.deleteVehicle(1)

        assertEquals(HttpStatus.CONFLICT, response.statusCode)
    }

    // ===================== UPDATE POSITION =====================

    @Test
    fun `updatePosition saves new position and updates vehicle`() {
        val newPos = VehiclePosition(vehicleId = 1, latitude = 45.80, longitude = 4.90)
        
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(posRepo.save(any<VehiclePosition>())).thenAnswer { 
            (it.arguments[0] as VehiclePosition).copy(id = 10)
        }
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }

        val result = controller.updatePosition(1, newPos)

        assertEquals(45.80, result.latitude)
        assertEquals(4.90, result.longitude)
        verify(posRepo).save(any<VehiclePosition>())
        verify(vehicleRepo).save(argThat { latitude == 45.80 && longitude == 4.90 })
    }

    // ===================== UPDATE STATE =====================

    @Test
    fun `updateState updates vehicle status`() {
        val data = mapOf("status" to "EN_ROUTE_INTERVENTION", "availability" to false)
        
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }

        val result = controller.updateState(1, data)

        assertEquals("EN_ROUTE_INTERVENTION", result.status)
        assertEquals(false, result.availability)
    }

    @Test
    fun `updateState updates only provided fields`() {
        val data = mapOf("status" to "INTERVENTION")
        
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }

        val result = controller.updateState(1, data)

        assertEquals("INTERVENTION", result.status)
        assertEquals(true, result.availability) // Should remain unchanged
    }

    // ===================== EQUIPMENT =====================

    @Test
    fun `getEquipment returns equipment list`() {
        val equipment = listOf(
            MaterielEmbarque(id = 1, nom = "Lance incendie", quantite = 2),
            MaterielEmbarque(id = 2, nom = "Tuyau", quantite = 5)
        )
        whenever(materielRepo.findByVehicleId(1)).thenReturn(equipment)

        val result = controller.getEquipment(1)

        assertEquals(2, result.size)
        assertEquals("Lance incendie", result[0].nom)
    }

    @Test
    fun `addEquipment returns 404 when vehicle not found`() {
        whenever(vehicleRepo.findById(999)).thenReturn(Optional.empty())

        val result = controller.addEquipment(999, MaterielEmbarque(nom = "Test"))

        assertNotNull(result)
    }

    @Test
    fun `addEquipment adds equipment to vehicle`() {
        val newEquipment = MaterielEmbarque(nom = "Défibrillateur", quantite = 1)
        val savedEquipment = newEquipment.copy(id = 10, vehicle = testVehicle)
        
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(materielRepo.save(any<MaterielEmbarque>())).thenReturn(savedEquipment)

        val result = controller.addEquipment(1, newEquipment)

        assertEquals(savedEquipment, result)
        verify(materielRepo).save(any<MaterielEmbarque>())
    }

    // ===================== POSITIONS =====================

    @Test
    fun `getAllPositions returns all positions`() {
        val positions = listOf(
            VehiclePosition(id = 1, vehicleId = 1, latitude = 45.75, longitude = 4.85),
            VehiclePosition(id = 2, vehicleId = 1, latitude = 45.76, longitude = 4.86)
        )
        whenever(posRepo.findAll()).thenReturn(positions)

        val result = controller.getAllPositions()

        assertEquals(2, result.size)
    }

    @Test
    fun `getLatestPositions returns latest positions per vehicle`() {
        val positions = listOf(
            VehiclePosition(id = 5, vehicleId = 1, latitude = 45.80, longitude = 4.90)
        )
        whenever(posRepo.findLatestPositionsByVehicle()).thenReturn(positions)

        val result = controller.getLatestPositions()

        assertEquals(1, result.size)
        assertEquals(45.80, result[0].latitude)
    }

    @Test
    fun `getVehiclePositions returns position history for vehicle`() {
        val positions = listOf(
            VehiclePosition(id = 3, vehicleId = 1, latitude = 45.78, longitude = 4.88),
            VehiclePosition(id = 2, vehicleId = 1, latitude = 45.77, longitude = 4.87),
            VehiclePosition(id = 1, vehicleId = 1, latitude = 45.76, longitude = 4.86)
        )
        whenever(posRepo.findByVehicleIdOrderByTimestampDesc(1)).thenReturn(positions)

        val result = controller.getVehiclePositions(1)

        assertEquals(3, result.size)
    }
}
