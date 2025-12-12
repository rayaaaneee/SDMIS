package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule")
data class Vehicule(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicule_id")
    val id: Int? = null,

    // Relation vers la Caserne (Clé étrangère)
    @ManyToOne
    @JoinColumn(name = "caserne_id", nullable = false)
    var caserne: Caserne? = null,

    @Column(unique = true)
    var immatriculation: String,

    @Column(name = "nom_radio")
    var nomRadio: String? = null,

    var statut: String = "CASERNE", // CASERNE, EN_INTERVENTION, etc.
    var disponibilite: Boolean = true,

    // Caractéristiques physiques
    var hauteur: Double? = null,
    var poids: Double? = null,

    // Capacités
    @Column(name = "capacite_eau")
    var capaciteEau: Int = 0,

    @Column(name = "portee_echelle")
    var porteeEchelle: Int = 0,

    @Column(name = "est_medicalise")
    var estMedicalise: Boolean = false,

    @Column(name = "places_assis")
    var placesAssis: Int = 2,

    // Position temps réel
    var latitude: Double? = null,
    var longitude: Double? = null
)