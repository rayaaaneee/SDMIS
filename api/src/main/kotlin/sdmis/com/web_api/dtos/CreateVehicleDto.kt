package sdmis.com.web_api.dtos

import jakarta.validation.constraints.*

data class CreateVehicleDto(
    @field:Positive(message = "Barracks ID must be positive")
    val barracksId: Int,
    
    @field:NotBlank(message = "License plate is required")
    @field:Size(min = 1, max = 20, message = "License plate must be between 1 and 20 characters")
    @field:Pattern(regexp = "^[A-Z0-9-]+$", message = "License plate must contain only uppercase letters, numbers, and hyphens")
    val licensePlate: String,
    
    @field:NotBlank(message = "Radio name is required")
    @field:Size(min = 1, max = 50, message = "Radio name must be between 1 and 50 characters")
    val radioName: String,
    
    @field:Size(max = 50, message = "Type must not exceed 50 characters")
    val type: String? = null,
    
    @field:PositiveOrZero(message = "Water capacity must be zero or positive")
    @field:Max(value = 100000, message = "Water capacity must not exceed 100000 liters")
    val waterCapacity: Int = 0,
    
    @field:PositiveOrZero(message = "Ladder reach must be zero or positive")
    @field:Max(value = 1000, message = "Ladder reach must not exceed 1000 meters")
    val porteeEchelle: Int = 0,
    
    val estMedicalise: Boolean = false,
    
    @field:Positive(message = "Seating capacity must be positive")
    @field:Max(value = 100, message = "Seating capacity must not exceed 100")
    val placesAssis: Int = 2,
    
    @field:Positive(message = "Height must be positive")
    @field:Max(value = 100, message = "Height must not exceed 100 meters")
    val height: Double? = null,
    
    @field:Positive(message = "Weight must be positive")
    @field:Max(value = 100000, message = "Weight must not exceed 100000 kg")
    val weight: Double? = null
)