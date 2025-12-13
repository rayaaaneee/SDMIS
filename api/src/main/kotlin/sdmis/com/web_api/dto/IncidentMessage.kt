package sdmis.com.web_api.dto

data class IncidentMessage(
    val id: Int? = null,
    val type: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val gravite: Int? = null,
    val statut: String? = null
)
