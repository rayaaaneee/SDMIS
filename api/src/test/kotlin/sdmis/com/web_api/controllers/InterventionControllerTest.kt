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
import sdmis.com.web_api.services.IncidentWsPublisher
import java.time.LocalDateTime
import java.util.*
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

@ExtendWith(MockitoExtension::class)
class InterventionControllerTest {

    @Mock
    private lateinit var intervRepo: InterventionRepository

    @Mock
    private lateinit var incidentRepo: IncidentRepository

    @Mock
    private lateinit var vehicleRepo: VehicleRepository

    @Mock
    private lateinit var lienRepo: InterventionVehicleRepository

    @Mock
    private lateinit var historiqueRepo: HistoriqueIncidentRepository

    @Mock
    private lateinit var hopitalRepo: HopitalRepository

    @Mock
    private lateinit var incidentWsPublisher: IncidentWsPublisher

    private lateinit var controller: InterventionController

    private val testIncident = Incident(
        id = 1,
        type = "Incendie",
        status = "SIGNALE",
        latitude = 45.75,
        longitude = 4.85
    )

    private val testVehicle = Vehicle(
        id = 1,
        barracksId = 1,
        licensePlate = "AB-123-CD",
        radioName = "VSAV-01",
        status = "CASERNE",
        availability = true
    )

    private val testHopital = Hopital(
        id = 1,
        nom = "Hôpital Edouard Herriot",
        latitude = 45.74,
        longitude = 4.87,
        gereGrandsBrules = true,
        gereTraumatologie = true
    )

    private val testIntervention = Intervention(
        id = 1,
        incidentId = 1,
        status = "EN_COURS",
        startDate = LocalDateTime.now()
    )

    @BeforeEach
    fun setUp() {
        controller = InterventionController(
            intervRepo,
            incidentRepo,
            vehicleRepo,
            lienRepo,
            historiqueRepo,
            hopitalRepo,
            incidentWsPublisher
        )
    }

    // ===================== GET ALL INTERVENTIONS =====================

    @Test
    fun `getAll returns all interventions`() {
        val interventions = listOf(testIntervention)
        whenever(intervRepo.findAll()).thenReturn(interventions)

        val result = controller.getAll()

        assertEquals(1, result.size)
        assertEquals(1, result[0].id)
    }

    // ===================== CREATE INTERVENTION =====================

    @Test
    fun `create returns 400 when incident not found`() {
        val request = CreateInterventionRequest(
            incident_id = 999,
            vehicule_ids = listOf(1)
        )
        whenever(incidentRepo.findById(999)).thenReturn(Optional.empty())

        val response = controller.create(request)

        assertEquals(HttpStatus.BAD_REQUEST, response.statusCode)
        assertEquals("Incident introuvable", response.body)
    }

    @Test
    fun `create creates intervention and assigns vehicles`() {
        val request = CreateInterventionRequest(
            incident_id = 1,
            vehicule_ids = listOf(1),
            decision_auto = false
        )
        val savedIntervention = testIntervention.copy(id = 10)

        whenever(incidentRepo.findById(1)).thenReturn(Optional.of(testIncident))
        whenever(intervRepo.save(any<Intervention>())).thenReturn(savedIntervention)
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(lienRepo.save(any<InterventionVehicle>())).thenAnswer { it.arguments[0] }
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }
        whenever(historiqueRepo.save(any<HistoriqueIncident>())).thenAnswer { it.arguments[0] }
        whenever(incidentRepo.save(any<Incident>())).thenAnswer { it.arguments[0] }
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.create(request)

        assertEquals(HttpStatus.OK, response.statusCode)
        @Suppress("UNCHECKED_CAST")
        val body = response.body as Map<String, Any?>
        assertEquals("Intervention créée", body["message"])
        assertEquals(10, body["intervention_id"])
        
        verify(lienRepo).save(any<InterventionVehicle>())
        verify(vehicleRepo).save(argThat { availability == false && status == "EN_ROUTE_INTERVENTION" })
    }

    @Test
    fun `create with hopital links hospital to intervention`() {
        val request = CreateInterventionRequest(
            incident_id = 1,
            vehicule_ids = listOf(1),
            hopital_id = 1
        )

        whenever(incidentRepo.findById(1)).thenReturn(Optional.of(testIncident))
        whenever(hopitalRepo.findById(1)).thenReturn(Optional.of(testHopital))
        whenever(intervRepo.save(any<Intervention>())).thenReturn(testIntervention.copy(hopitalDestination = testHopital))
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(lienRepo.save(any<InterventionVehicle>())).thenAnswer { it.arguments[0] }
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }
        whenever(historiqueRepo.save(any<HistoriqueIncident>())).thenAnswer { it.arguments[0] }
        whenever(incidentRepo.save(any<Incident>())).thenAnswer { it.arguments[0] }
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.create(request)

        assertEquals(HttpStatus.OK, response.statusCode)
        @Suppress("UNCHECKED_CAST")
        val body = response.body as Map<String, Any?>
        assertEquals("Hôpital Edouard Herriot", body["hopital"])
    }

    @Test
    fun `create skips unavailable vehicles`() {
        val unavailableVehicle = testVehicle.copy(id = 2, availability = false)
        val request = CreateInterventionRequest(
            incident_id = 1,
            vehicule_ids = listOf(1, 2)
        )

        whenever(incidentRepo.findById(1)).thenReturn(Optional.of(testIncident))
        whenever(intervRepo.save(any<Intervention>())).thenReturn(testIntervention)
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(vehicleRepo.findById(2)).thenReturn(Optional.of(unavailableVehicle))
        whenever(lienRepo.save(any<InterventionVehicle>())).thenAnswer { it.arguments[0] }
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }
        whenever(historiqueRepo.save(any<HistoriqueIncident>())).thenAnswer { it.arguments[0] }
        whenever(incidentRepo.save(any<Incident>())).thenAnswer { it.arguments[0] }
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.create(request)

        assertEquals(HttpStatus.OK, response.statusCode)
        @Suppress("UNCHECKED_CAST")
        val body = response.body as Map<String, Any?>
        @Suppress("UNCHECKED_CAST")
        val assignedVehicles = body["vehicules_assignes"] as List<Int>
        assertEquals(1, assignedVehicles.size)
        assertTrue(1 in assignedVehicles)
    }

    // ===================== ADD VEHICLE TO INTERVENTION =====================

    @Test
    fun `addVehiculeToIntervention returns 404 when intervention not found`() {
        whenever(intervRepo.findById(999)).thenReturn(Optional.empty())

        val response = controller.addVehiculeToIntervention(999, 1)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `addVehiculeToIntervention returns 404 when vehicle not found`() {
        whenever(intervRepo.findById(1)).thenReturn(Optional.of(testIntervention))
        whenever(vehicleRepo.findById(999)).thenReturn(Optional.empty())

        val response = controller.addVehiculeToIntervention(1, 999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `addVehiculeToIntervention returns 400 when vehicle unavailable`() {
        val unavailableVehicle = testVehicle.copy(availability = false)
        
        whenever(intervRepo.findById(1)).thenReturn(Optional.of(testIntervention))
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(unavailableVehicle))

        val response = controller.addVehiculeToIntervention(1, 1)

        assertEquals(HttpStatus.BAD_REQUEST, response.statusCode)
        @Suppress("UNCHECKED_CAST")
        val body = response.body as Map<String, Any?>
        assertEquals("Véhicule non disponible", body["error"])
    }

    @Test
    fun `addVehiculeToIntervention adds vehicle as reinforcement`() {
        whenever(intervRepo.findById(1)).thenReturn(Optional.of(testIntervention))
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(lienRepo.save(any<InterventionVehicle>())).thenAnswer { it.arguments[0] }
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }

        val response = controller.addVehiculeToIntervention(1, 1)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(lienRepo).save(argThat { operationalRole == "RENFORT" })
        verify(vehicleRepo).save(argThat { status == "EN_ROUTE_RENFORT" && availability == false })
    }

    // ===================== REMOVE VEHICLE FROM INTERVENTION =====================

    @Test
    fun `removeVehiculeFromIntervention returns 404 when link not found`() {
        val lienId = InterventionVehicleId(999, 1)
        whenever(lienRepo.existsById(lienId)).thenReturn(false)

        val response = controller.removeVehiculeFromIntervention(999, 1)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `removeVehiculeFromIntervention releases vehicle`() {
        val lienId = InterventionVehicleId(1, 1)
        val lien = InterventionVehicle(id = lienId, operationalRole = "PRIMAIRE")
        
        whenever(lienRepo.existsById(lienId)).thenReturn(true)
        whenever(lienRepo.findById(lienId)).thenReturn(Optional.of(lien))
        whenever(lienRepo.save(any<InterventionVehicle>())).thenAnswer { it.arguments[0] }
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }

        val response = controller.removeVehiculeFromIntervention(1, 1)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(vehicleRepo).save(argThat { availability == true && status == "CASERNE" })
        verify(lienRepo).save(argThat { arrivalDate != null })
    }

    // ===================== CLOTURER INTERVENTION =====================

    @Test
    fun `cloturer terminates intervention and releases all vehicles`() {
        val lien = InterventionVehicle(
            id = InterventionVehicleId(1, 1),
            operationalRole = "PRIMAIRE",
            releaseDate = null
        )
        val incident = testIncident.copy(status = "EN_COURS")

        whenever(intervRepo.findById(1)).thenReturn(Optional.of(testIntervention))
        whenever(intervRepo.save(any<Intervention>())).thenAnswer { it.arguments[0] }
        whenever(lienRepo.findById_InterventionId(1)).thenReturn(listOf(lien))
        whenever(lienRepo.save(any<InterventionVehicle>())).thenAnswer { it.arguments[0] }
        whenever(vehicleRepo.findById(1)).thenReturn(Optional.of(testVehicle))
        whenever(vehicleRepo.save(any<Vehicle>())).thenAnswer { it.arguments[0] }
        whenever(incidentRepo.findById(1)).thenReturn(Optional.of(incident))
        whenever(historiqueRepo.save(any<HistoriqueIncident>())).thenAnswer { it.arguments[0] }
        whenever(incidentRepo.save(any<Incident>())).thenAnswer { it.arguments[0] }

        controller.cloturer(1)

        verify(intervRepo).save(argThat { status == "TERMINEE" && endDate != null })
        verify(vehicleRepo).save(argThat { availability == true && status == "CASERNE" })
    }
}
