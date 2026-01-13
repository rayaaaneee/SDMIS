package sdmis.com.web_api.dtos

import jakarta.validation.Validation
import jakarta.validation.Validator
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class CreateVehicleDtoValidationTest {

    private lateinit var validator: Validator

    @BeforeEach
    fun setUp() {
        val factory = Validation.buildDefaultValidatorFactory()
        validator = factory.validator
    }

    @Test
    fun `valid dto passes validation`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            waterCapacity = 500,
            placesAssis = 4
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isEmpty())
    }

    @Test
    fun `barracksId must be positive`() {
        val dto = CreateVehicleDto(
            barracksId = -1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01"
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "barracksId" })
    }

    @Test
    fun `licensePlate cannot be blank`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "",
            radioName = "VSAV-01"
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "licensePlate" })
    }

    @Test
    fun `licensePlate must match pattern`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "ab-123-cd", // lowercase not allowed
            radioName = "VSAV-01"
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { 
            it.propertyPath.toString() == "licensePlate" && 
            it.message.contains("uppercase")
        })
    }

    @Test
    fun `radioName cannot be blank`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = ""
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "radioName" })
    }

    @Test
    fun `waterCapacity must be zero or positive`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            waterCapacity = -100
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "waterCapacity" })
    }

    @Test
    fun `waterCapacity has max limit`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            waterCapacity = 200000 // exceeds 100000 limit
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "waterCapacity" })
    }

    @Test
    fun `placesAssis must be positive`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            placesAssis = 0
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "placesAssis" })
    }

    @Test
    fun `height must be positive when provided`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            height = -1.0
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "height" })
    }

    @Test
    fun `weight must be positive when provided`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            weight = -1000.0
        )

        val violations = validator.validate(dto)

        assertTrue(violations.isNotEmpty())
        assertTrue(violations.any { it.propertyPath.toString() == "weight" })
    }

    @Test
    fun `default values are set correctly`() {
        val dto = CreateVehicleDto(
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01"
        )

        assertEquals(0, dto.waterCapacity)
        assertEquals(0, dto.porteeEchelle)
        assertEquals(false, dto.estMedicalise)
        assertEquals(2, dto.placesAssis)
    }
}
