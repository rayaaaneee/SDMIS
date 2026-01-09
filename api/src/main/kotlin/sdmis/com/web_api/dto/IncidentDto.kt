package sdmis.com.web_api.dto

data class TypeIncidentDto(
    val id: Int?,
    val name: String?,
    val category: String?
)

data class IncidentDto(
    val id: Int?,
    val type: String?,
    val typeIncident: TypeIncidentDto?,
    val latitude: Double?,
    val longitude: Double?,
    val severity: Int?,
    val status: String?
)