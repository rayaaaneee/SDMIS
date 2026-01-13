package sdmis.com.web_api.controllers

import com.fasterxml.jackson.databind.ObjectMapper
import org.junit.jupiter.api.Test
import org.mockito.kotlin.*
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest
import org.springframework.boot.test.mock.mockito.MockBean
import org.springframework.context.annotation.Import
import org.springframework.http.MediaType
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.*
import sdmis.com.web_api.config.TestSecurityConfig
import sdmis.com.web_api.models.Incident
import sdmis.com.web_api.models.TypeIncident
import sdmis.com.web_api.repositories.IncidentRepository
import sdmis.com.web_api.repositories.HistoriqueIncidentRepository
import sdmis.com.web_api.repositories.TypeIncidentRepository
import sdmis.com.web_api.services.IncidentWsPublisher
import java.util.*

@WebMvcTest(IncidentController::class)
@Import(TestSecurityConfig::class)
@ActiveProfiles("test")
@AutoConfigureMockMvc(addFilters = false)
class IncidentControllerIntegrationTest {

    @Autowired
    private lateinit var mockMvc: MockMvc

    @Autowired
    private lateinit var objectMapper: ObjectMapper

    @MockBean
    private lateinit var incidentRepository: IncidentRepository

    @MockBean
    private lateinit var historiqueRepo: HistoriqueIncidentRepository

    @MockBean
    private lateinit var typeIncidentRepository: TypeIncidentRepository

    @MockBean
    private lateinit var incidentWsPublisher: IncidentWsPublisher

    @Test
    fun `GET incidents returns list of incidents`() {
        val incidents = listOf(
            Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85),
            Incident(id = 2, type = "Accident", status = "EN_COURS", latitude = 45.76, longitude = 4.86)
        )
        whenever(incidentRepository.findAll()).thenReturn(incidents)

        mockMvc.perform(get("/api/incidents"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].id").value(1))
            .andExpect(jsonPath("$[0].type").value("Incendie"))
    }

    @Test
    fun `GET incident by id returns incident when found`() {
        val incident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(incident))

        mockMvc.perform(get("/api/incidents/1"))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.type").value("Incendie"))
    }

    @Test
    fun `GET incident by id returns 404 when not found`() {
        whenever(incidentRepository.findById(999)).thenReturn(Optional.empty())

        mockMvc.perform(get("/api/incidents/999"))
            .andExpect(status().isNotFound)
    }

    @Test
    fun `POST incident creates new incident`() {
        val incident = Incident(type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        val savedIncident = incident.copy(id = 1)
        
        whenever(typeIncidentRepository.findByNomIgnoreCase(any())).thenReturn(null)
        whenever(incidentRepository.save(any<Incident>())).thenReturn(savedIncident)
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        mockMvc.perform(
            post("/api/incidents")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(incident))
        )
            .andExpect(status().isCreated)
            .andExpect(jsonPath("$.id").value(1))
    }

    @Test
    fun `PUT incident updates existing incident`() {
        val existingIncident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        val updatedIncident = existingIncident.copy(status = "EN_COURS")
        
        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(existingIncident))
        whenever(incidentRepository.save(any<Incident>())).thenReturn(updatedIncident)
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        mockMvc.perform(
            put("/api/incidents/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedIncident))
        )
            .andExpect(status().isOk)
    }

    @Test
    fun `DELETE incident removes incident`() {
        val incident = Incident(id = 1, type = "Incendie", status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        
        whenever(incidentRepository.findById(1)).thenReturn(Optional.of(incident))
        doNothing().whenever(incidentRepository).delete(any())
        doNothing().whenever(incidentWsPublisher).publishIncidentChanged(any())

        mockMvc.perform(delete("/api/incidents/1"))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.message").value("Incident supprimé"))
    }
}
