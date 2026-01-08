package sdmis.com.web_api.dtos

data class CreateVehicleDto(
    val barracksId: Int,
    val licensePlate: String,
    val radioName: String,
    val type: String? = null,
    val waterCapacity: Int = 0,
    val porteeEchelle: Int = 0,
    val estMedicalise: Boolean = false,
    val placesAssis: Int = 2,
    val height: Double? = null,
    val weight: Double? = null
)