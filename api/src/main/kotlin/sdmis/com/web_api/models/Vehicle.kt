package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule")
data class Vehicle(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicule_id")
    val id: Int? = null,

    @Column(name = "caserne_id", nullable = true)
    var barracksId: Int? = null,

    @Column(name = "immatriculation")
    var licensePlate: String? = null,

    @Column(name = "nom_radio")
    var radioName: String? = null,

    var status: String = "CASERNE",
    var availability: Boolean = true,

    var height: Double? = null,
    var weight: Double? = null,

    @Column(name = "capacite_eau")
    var waterCapacity: Int = 0,

    @Column(name = "portee_echelle")
    var ladderReach: Int = 0,

    @Column(name = "est_medicalise")
    var isMedicalized: Boolean = false,

    @Column(name = "places_assis")
    var seatingCapacity: Int = 2,

    @Column(name = "equipage_actuel")
    var currentCrew: Int = 0,

    var latitude: Double? = null,
    var longitude: Double? = null
)
