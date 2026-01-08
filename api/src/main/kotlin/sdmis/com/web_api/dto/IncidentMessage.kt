package sdmis.com.web_api.dto

import com.fasterxml.jackson.annotation.JsonProperty
import com.fasterxml.jackson.annotation.JsonAlias

data class IncidentMessage(
    val id: Int? = null,
    val type: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val severity: Int? = null,
    @JsonProperty("status")  // Allow both 'statut' (legacy) and 'status' from JSON
    @JsonAlias("statut")
    val status: String? = null
)
