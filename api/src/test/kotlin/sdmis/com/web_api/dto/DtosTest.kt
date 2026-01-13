package sdmis.com.web_api.dto

import org.junit.jupiter.api.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class DtosTest {

    // ===================== INCIDENT DTO =====================

    @Test
    fun `IncidentDto can be created with all properties`() {
        val typeDto = TypeIncidentDto(id = 1, name = "Incendie", category = "Feu")
        val dto = IncidentDto(
            id = 1,
            type = "Incendie",
            typeIncident = typeDto,
            latitude = 45.75,
            longitude = 4.85,
            severity = 3,
            status = "EN_COURS"
        )

        assertEquals(1, dto.id)
        assertEquals("Incendie", dto.type)
        assertEquals(45.75, dto.latitude)
        assertEquals(4.85, dto.longitude)
        assertEquals(3, dto.severity)
        assertEquals("EN_COURS", dto.status)
        assertEquals("Incendie", dto.typeIncident?.name)
    }

    @Test
    fun `IncidentDto can have null values`() {
        val dto = IncidentDto(
            id = null,
            type = null,
            typeIncident = null,
            latitude = 0.0,
            longitude = 0.0,
            severity = null,
            status = "SIGNALE"
        )

        assertNull(dto.id)
        assertNull(dto.type)
        assertNull(dto.typeIncident)
        assertNull(dto.severity)
    }

    // ===================== TYPE INCIDENT DTO =====================

    @Test
    fun `TypeIncidentDto can be created`() {
        val dto = TypeIncidentDto(id = 1, name = "Accident", category = "Secours")

        assertEquals(1, dto.id)
        assertEquals("Accident", dto.name)
        assertEquals("Secours", dto.category)
    }

    @Test
    fun `TypeIncidentDto category can be null`() {
        val dto = TypeIncidentDto(id = 1, name = "Divers", category = null)

        assertNull(dto.category)
    }

    // ===================== INCIDENT MESSAGE =====================

    @Test
    fun `IncidentMessage can be created for websocket`() {
        val message = IncidentMessage(
            id = 1,
            type = "Incendie",
            latitude = 45.75,
            longitude = 4.85,
            severity = 3,
            status = "SIGNALE"
        )

        assertEquals(1, message.id)
        assertEquals("Incendie", message.type)
        assertEquals("SIGNALE", message.status)
    }

    @Test
    fun `IncidentMessage has null defaults`() {
        val message = IncidentMessage()

        assertNull(message.id)
        assertNull(message.type)
        assertNull(message.status)
    }
}
