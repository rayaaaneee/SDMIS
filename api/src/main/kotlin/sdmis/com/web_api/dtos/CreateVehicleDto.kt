package sdmis.com.web_api.dtos

data class CreateVehicleDto(
    val barracksId: Int,
    val licensePlate: String,
    val radioName: String,
    val type: String? = null,
    val waterCapacity: Int = 0
)