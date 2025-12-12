package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "incident")
data class Incident(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "incident_id")
    val id: Int? = null,

    // Relation vers TypeIncident
    @ManyToOne
    @JoinColumn(name = "type_incident_id", nullable = false)
    var typeIncident: TypeIncident? = null,

    // On garde description et statut
    var description: String? = null,
    var statut: String = "SIGNALE",
    var gravite: Int? = 1,

    // Localisation
    var latitude: Double,
    var longitude: Double,

    // Besoins calculés ou saisis
    @Column(name = "besoin_eau")
    var besoinEau: Int = 0,

    @Column(name = "besoin_echelle")
    var besoinEchelle: Boolean = false,

    @Column(name = "besoin_medecin")
    var besoinMedecin: Boolean = false,

    @Column(name = "timestamp_creation")
    var timestampCreation: LocalDateTime = LocalDateTime.now()
)