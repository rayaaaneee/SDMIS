package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule")
data class Vehicule(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicule_id")
    val id: Int? = null,

    @Column(name = "caserne_id", nullable = true)
    var caserneId: Int? = null,

    @Column(name = "immatriculation")
    var immatriculation: String? = null,

    @Column(name = "nom_radio")
    var nomRadio: String? = null,

    var statut: String = "CASERNE",
    var disponibilite: Boolean = true,

    var hauteur: Double? = null,
    var poids: Double? = null,

    @Column(name = "capacite_eau")
    var capaciteEau: Int = 0,

    @Column(name = "portee_echelle")
    var porteeEchelle: Int = 0,

    @Column(name = "est_medicalise")
    var estMedicalise: Boolean = false,

    @Column(name = "places_assis")
    var placesAssis: Int = 2,

    @Column(name = "equipage_actuel")
    var equipageActuel: Int = 0,

    var latitude: Double? = null,
    var longitude: Double? = null
)
