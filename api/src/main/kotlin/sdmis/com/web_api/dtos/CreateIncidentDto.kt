package sdmis.com.web_api.dtos

data class CreateIncidentDto(
    val type_incident_id: Int,
    val latitude: Double,
    val longitude: Double,
    val severity: Int? = null,
    val description: String? = null
)