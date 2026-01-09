package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule")
data class Vehicle(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicule_id")
    val id: Int? = null,

    @Column(name = "caserne_id")
    var barracksId: Int? = null,

    @Column(name = "immatriculation")
    var licensePlate: String? = null,

    @Column(name = "nom_radio")
    var radioName: String? = null,

    var status: String? = null,
    var availability: Boolean = true,

    var height: Double? = null,
    var weight: Double? = null,

    @Column(name = "capacite_eau")
    var waterCapacity: Int? = null,

    @Column(name = "portee_echelle")
    var porteeEchelle: Int? = null,

    @Column(name = "est_medicalise")
    var estMedicalise: Boolean? = null,

    @Column(name = "places_assis")
    var placesAssis: Int? = null,

    @Column(name = "equipage_actuel")
    var equipageActuel: Int? = null,

    var latitude: Double? = null,
    var longitude: Double? = null
)
