package sdmis.com.web_api.dtos

data class CreateVehicleDto(
    val barracksId: Int,
    val licensePlate: String,
    val radioName: String,
    val type: String? = null,
    val waterCapacity: Int = 0
    val portee_echelle: Int = 0,
    val est_medicalise: Boolean = false,
    val places_assis: Int = 2,
    val hauteur: Double? = null,
    val poids: Double? = null
)