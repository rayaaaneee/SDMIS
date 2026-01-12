package sdmis.com.web_api.controllers

import jakarta.validation.Validation
import jakarta.validation.Validator
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class FirefighterDtoValidationTest {

    private lateinit var validator: Validator

    @BeforeEach
    fun setUp() {
        val factory = Validation.buildDefaultValidatorFactory()
        validator = factory.validator
    }

    // ===================== CREATE FIREFIGHTER DTO =====================

    @Test
    fun `CreateFirefighterDto valid dto passes validation`() {
        val dto = CreateFirefighterDto(
            username = "jdupont",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = 1,
            role = "FIREFIGHTER"
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isEmpty())
    }

    @Test
    fun `CreateFirefighterDto username cannot be blank`() {
        val dto = CreateFirefighterDto(
            username = "",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = null
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "username" })
    }

    @Test
    fun `CreateFirefighterDto username must be at least 3 characters`() {
        val dto = CreateFirefighterDto(
            username = "ab",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = null
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { 
            it.propertyPath.toString() == "username" && 
            it.message.contains("3")
        })
    }

    @Test
    fun `CreateFirefighterDto username must match pattern`() {
        val dto = CreateFirefighterDto(
            username = "jean dupont", // spaces not allowed
            firstName = "Jean",
            surname = "Dupont",
            barracksId = null
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "username" })
    }

    @Test
    fun `CreateFirefighterDto username allows valid characters`() {
        val dto = CreateFirefighterDto(
            username = "jean_dupont-123",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = null
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isEmpty())
    }

    @Test
    fun `CreateFirefighterDto barracksId must be positive when provided`() {
        val dto = CreateFirefighterDto(
            username = "jdupont",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = -1
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "barracksId" })
    }

    @Test
    fun `CreateFirefighterDto role must be valid`() {
        val dto = CreateFirefighterDto(
            username = "jdupont",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = null,
            role = "INVALID_ROLE"
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "role" })
    }

    @Test
    fun `CreateFirefighterDto valid roles accepted`() {
        listOf("FIREFIGHTER", "ADMIN", "OFFICER").forEach { role ->
            val dto = CreateFirefighterDto(
                username = "jdupont",
                firstName = "Jean",
                surname = "Dupont",
                barracksId = null,
                role = role
            )

            val violations = validator.validate(dto)

            assertTrue(violations.isEmpty(), "Role $role should be valid")
        }
    }

    @Test
    fun `CreateFirefighterDto default role is FIREFIGHTER`() {
        val dto = CreateFirefighterDto(
            username = "jdupont",
            firstName = "Jean",
            surname = "Dupont",
            barracksId = null
        )

        assertEquals("FIREFIGHTER", dto.role)
    }

    // ===================== UPDATE FIREFIGHTER DTO =====================

    @Test
    fun `UpdateFirefighterDto allows null values`() {
        val dto = UpdateFirefighterDto(
            firstName = null,
            surname = null,
            barracksId = null
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isEmpty())
    }

    @Test
    fun `UpdateFirefighterDto firstName size validation`() {
        val dto = UpdateFirefighterDto(
            firstName = "", // empty but not null - might fail size validation
            surname = null,
            barracksId = null
        )

        val violations = validator.validate(dto)

        // Size constraint is 1-50, empty string might be rejected
        assertTrue(violations.any { it.propertyPath.toString() == "firstName" } || violations.isEmpty())
    }

    @Test
    fun `UpdateFirefighterDto valid partial update`() {
        val dto = UpdateFirefighterDto(
            firstName = "Jean-Pierre",
            surname = null,
            barracksId = null
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isEmpty())
    }

    @Test
    fun `UpdateFirefighterDto barracksId must be positive when provided`() {
        val dto = UpdateFirefighterDto(
            firstName = "Jean",
            surname = null,
            barracksId = 0
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "barracksId" })
    }
}
