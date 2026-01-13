package sdmis.com.web_api.controllers

import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mock
import org.mockito.junit.jupiter.MockitoExtension
import org.mockito.kotlin.*
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.Incident
import sdmis.com.web_api.models.TypeIncident
import sdmis.com.web_api.models.HistoriqueIncident
import sdmis.com.web_api.repositories.IncidentRepository
import sdmis.com.web_api.repositories.HistoriqueIncidentRepository
import sdmis.com.web_api.repositories.TypeIncidentRepository
import sdmis.com.web_api.services.IncidentWsPublisher
import java.util.*
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

@ExtendWith(MockitoExtension::class)
class IncidentControllerTest {

    @Mock
    private lateinit var incidentRepository: IncidentRepository

    @Mock
    private lateinit var historiqueRepo: HistoriqueIncidentRepository

    @Mock
    private lateinit var typeIncidentRepository: TypeIncidentRepository

    @Mock
    private lateinit var incidentWsPublisher: IncidentWsPublisher

    private lateinit var controller: IncidentController

    @BeforeEach
    fun setUp() {
        controller = IncidentController(
            incidentRepository,
            historiqueRepo,
            typeIncidentRepository,
            incidentWsPublisher
        )
    }

    // ===================== GET ALL INCIDENTS =====================

    @Test
    fun `getAllIncidents returns empty list when no incidents exist`() {
        whenever(incidentRepository.findAll()).thenReturn(emptyList())

        val result = controller.getAllIncidents()

        assertEquals(0, result.size)
        verify(incidentRepository).findAll()
    }

    @Test
    fun `getAllIncidents returns list of incidents as DTOs`() {
        val typeIncident = TypeIncident(id = 1, nom = "Incendie", categorie = "Feu")
        val incidents = listOf(
            Incident(id = 1, typeIncident = typeIncident, status = "SIGNALE", latitude = 45.75, longitude = 4.85),
            Incident(id = 2, type = "Accident", status = "EN_COURS", latitude = 45.76, longitude = 4.86, severity = 3)
        )
        whenever(incidentRepository.findAll()).thenReturn(incidents)

        val result = controller.getAllIncidents()

        assertEquals(2, result.size)
        assertEquals(1, result[0].id)
        assertEquals("Incendie", result[0].type)
        assertEquals("SIGNALE", result[0].status)
        assertEquals(2, result[1].id)
        assertEquals("Accident", result[1].type)
        assertEquals(3, result[1].severity)
    }

    // ===================== GET INCIDENT BY ID =====================

    @Test
    fun `getIncident returns incident when found`() {
        val incident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(incident))

        val response = controller.getIncident(1)

        assertEquals(HttpStatus.OK, response.statusCode)
        assertNotNull(response.body)
        assertEquals(1, response.body!!.id)
        assertEquals("Incendie", response.body!!.type)
    }

    @Test
    fun `getIncident returns 404 when incident not found`() {
        whenever(incidentRepository.findById(999)).thenReturn(Optional.empty())

        val response = controller.getIncident(999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
        assertNull(response.body)
    }

    // ===================== CREATE INCIDENT =====================

    @Test
    fun `createIncident creates and returns incident`() {
        val incident = Incident(type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        val savedIncident = incident.copy(id = 1)
        
        whenever(typeIncidentRepository.findByNomIgnoreCase("Incendie")).thenReturn(null)
        whenever(incidentRepository.save(any<Incident>())).thenReturn(savedIncident)
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.createIncident(incident)

        assertEquals(HttpStatus.CREATED, response.statusCode)
        assertEquals(1, response.body?.id)
        verify(incidentRepository).save(any<Incident>())
        verify(incidentWsPublisher).publishIncidentChanged(savedIncident)
    }

    @Test
    fun `createIncident maps type string to TypeIncident entity`() {
        val typeIncident = TypeIncident(id = 1, nom = "Incendie", categorie = "Feu")
        val incident = Incident(type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        val savedIncident = incident.copy(id = 1, typeIncident = typeIncident)
        
        whenever(typeIncidentRepository.findByNomIgnoreCase("Incendie")).thenReturn(typeIncident)
        whenever(incidentRepository.save(any<Incident>())).thenReturn(savedIncident)
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.createIncident(incident)

        assertEquals(HttpStatus.CREATED, response.statusCode)
        verify(typeIncidentRepository).findByNomIgnoreCase("Incendie")
    }

    // ===================== UPDATE INCIDENT =====================

    @Test
    fun `updateIncident returns 404 when incident not found`() {
        whenever(incidentRepository.findById(999)).thenReturn(Optional.empty())

        val response = controller.updateIncident(999, Incident(status = "TERMINE", latitude = 0.0, longitude = 0.0))

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `updateIncident updates and returns incident`() {
        val existingIncident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        val updatedDetails = Incident(status = "EN_COURS", latitude = 45.76, longitude = 4.86, severity = 3)
        val savedIncident = existingIncident.copy(status = "EN_COURS", latitude = 45.76, longitude = 4.86, severity = 3)

        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(existingIncident))
        whenever(incidentRepository.save(any<Incident>())).thenReturn(savedIncident)
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.updateIncident(1, updatedDetails)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(incidentRepository).save(any<Incident>())
        verify(incidentWsPublisher).publishIncidentChanged(any())
    }

    @Test
    fun `updateIncident creates history when status changes`() {
        val existingIncident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        val updatedDetails = Incident(status = "EN_COURS", latitude = 45.75, longitude = 4.85)

        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(existingIncident))
        whenever(incidentRepository.save(any<Incident>())).thenReturn(existingIncident.copy(status = "EN_COURS"))
        whenever(historiqueRepo.save(any<HistoriqueIncident>())).thenReturn(
            HistoriqueIncident(id = 1, incidentId = 1, previousStatus = "SIGNALE", newStatus = "EN_COURS")
        )
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        controller.updateIncident(1, updatedDetails)

        verify(historiqueRepo).save(argThat { 
            previousStatus == "SIGNALE" && newStatus == "EN_COURS" && incidentId == 1
        })
    }

    // ===================== DELETE INCIDENT =====================

    @Test
    fun `deleteIncident returns 404 when incident not found`() {
        whenever(incidentRepository.findById(999)).thenReturn(Optional.empty())

        val response = controller.deleteIncident(999)

        assertEquals(HttpStatus.NOT_FOUND, response.statusCode)
    }

    @Test
    fun `deleteIncident deletes and returns success message`() {
        val incident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(incident))
        doNothing().whenever(incidentRepository).delete(any())
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        val response = controller.deleteIncident(1)

        assertEquals(HttpStatus.OK, response.statusCode)
        verify(incidentRepository).delete(incident)
        verify(incidentWsPublisher).publishIncidentChanged(argThat { status == "DELETED" })
    }
}
