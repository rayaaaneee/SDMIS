package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule")
data class Vehicule(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicule_id")
    val id: Int? = null,

    @Column(name = "caserne_id")
    var caserneId: Int? = null,

    @Column(name = "immatriculation")
    var immatriculation: String? = null,

    @Column(name = "nom_radio")
    var nomRadio: String? = null,

    var statut: String? = null,
    var disponibilite: Boolean = true,

    var hauteur: Double? = null,
    var poids: Double? = null,

    @Column(name = "capacite_eau")
    var capaciteEau: Int? = null,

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
