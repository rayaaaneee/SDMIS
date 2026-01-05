package sdmis.com.web_api.dtos

data class CreateIncidentDto(
    val type_incident_id: Int,
    val latitude: Double,
    val longitude: Double,
    val gravite: Int = 1,
    val description: String? = null
)