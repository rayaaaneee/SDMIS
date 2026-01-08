package sdmis.com.web_api.dtos

data class CreateVehiculeDto(
    val caserne_id: Int,
    val immatriculation: String,
    val nom_radio: String?,
    val capacite_eau: Int = 0,
    val portee_echelle: Int = 0,
    val est_medicalise: Boolean = false,
    val places_assis: Int = 2,
    val hauteur: Double? = null,
    val poids: Double? = null
)