package sdmis.com.web_api.dto

data class TypeIncidentDto(
    val id: Int?,
    val nom: String?,
    val categorie: String?
)

data class IncidentDto(
    val id: Int?,
    val type: String?,
    val typeIncident: TypeIncidentDto?,
    val latitude: Double?,
    val longitude: Double?,
    val gravite: Int?,
    val statut: String?
)
