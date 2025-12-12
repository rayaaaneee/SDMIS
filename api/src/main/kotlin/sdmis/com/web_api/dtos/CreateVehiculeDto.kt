package sdmis.com.web_api.dtos

data class CreateVehiculeDto(
    val caserne_id: Int,
    val immatriculation: String,
    val nom_radio: String,
    val type: String? = null, // Pour info, ou mapping manuel
    val capacite_eau: Int = 0
    // Ajoutez les autres champs selon besoin
)