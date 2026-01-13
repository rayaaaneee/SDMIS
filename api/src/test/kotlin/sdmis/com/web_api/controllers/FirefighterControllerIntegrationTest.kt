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
import sdmis.com.web_api.models.Firefighter
import sdmis.com.web_api.models.Barracks
import sdmis.com.web_api.repositories.FirefighterRepository
import sdmis.com.web_api.repositories.BarracksRepository
import java.util.*

@WebMvcTest(FirefighterController::class)
@Import(TestSecurityConfig::class)
@ActiveProfiles("test")
@AutoConfigureMockMvc(addFilters = false)
class FirefighterControllerIntegrationTest {

    @Autowired
    private lateinit var mockMvc: MockMvc

    @Autowired
    private lateinit var objectMapper: ObjectMapper

    @MockBean
    private lateinit var firefighterRepo: FirefighterRepository

    @MockBean
    private lateinit var barracksRepo: BarracksRepository

    @MockBean
    private lateinit var profilePictureService: sdmis.com.web_api.services.ProfilePictureService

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

    @Test
    fun `GET firefighters returns list of firefighters`() {
        whenever(firefighterRepo.findAll()).thenReturn(listOf(testFirefighter))

        mockMvc.perform(get("/api/firefighters"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].id").value(1))
            .andExpect(jsonPath("$[0].username").value("jdupont"))
    }

    @Test
    fun `GET firefighter by id returns firefighter when found`() {
        whenever(firefighterRepo.findById(1)).thenReturn(Optional.of(testFirefighter))

        mockMvc.perform(get("/api/firefighters/1"))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.username").value("jdupont"))
            .andExpect(jsonPath("$.firstName").value("Jean"))
    }

    @Test
    fun `GET firefighter by id returns 404 when not found`() {
        whenever(firefighterRepo.findById(999)).thenReturn(Optional.empty())

        mockMvc.perform(get("/api/firefighters/999"))
            .andExpect(status().isNotFound)
    }

    @Test
    fun `POST firefighter creates new firefighter`() {
        val dto = CreateFirefighterDto(
            username = "nnouveau",
            firstName = "Nicolas",
            surname = "Nouveau",
            barracksId = 1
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

        mockMvc.perform(
            post("/api/firefighters")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto))
        )
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.id").value(2))
            .andExpect(jsonPath("$.username").value("nnouveau"))
    }

    @Test
    fun `POST firefighter returns 400 when username exists`() {
        val dto = CreateFirefighterDto(
            username = "jdupont",
            firstName = "Jacques",
            surname = "Dupont",
            barracksId = 1
        )

        whenever(firefighterRepo.findByUsername("jdupont")).thenReturn(testFirefighter)

        mockMvc.perform(
            post("/api/firefighters")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto))
        )
            .andExpect(status().isBadRequest)
    }

    @Test
    fun `PUT firefighter updates existing firefighter`() {
        val dto = UpdateFirefighterDto(firstName = "Jean-Pierre", surname = null, barracksId = null)
        val updatedFirefighter = testFirefighter.copy(firstName = "Jean-Pierre")

        whenever(firefighterRepo.findById(1)).thenReturn(Optional.of(testFirefighter))
        whenever(firefighterRepo.save(any<Firefighter>())).thenReturn(updatedFirefighter)

        mockMvc.perform(
            put("/api/firefighters/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto))
        )
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.firstName").value("Jean-Pierre"))
    }

    @Test
    fun `DELETE firefighter removes firefighter`() {
        whenever(firefighterRepo.existsById(1)).thenReturn(true)
        doNothing().whenever(firefighterRepo).deleteById(1)

        mockMvc.perform(delete("/api/firefighters/1"))
            .andExpect(status().isNoContent)
    }

    @Test
    fun `DELETE firefighter returns 404 when not found`() {
        whenever(firefighterRepo.existsById(999)).thenReturn(false)

        mockMvc.perform(delete("/api/firefighters/999"))
            .andExpect(status().isNotFound)
    }
}
