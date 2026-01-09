package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "incident")
data class Incident(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "incident_id")
    val id: Int? = null,

    // Keep a transient 'type' field to accept client-provided simple names in JSON bodies
    @Transient
    var type: String? = null,

    // Persisted relationship to the 'type_incident' referential table
    @ManyToOne
    @JoinColumn(name = "type_incident_id")
    var typeIncident: TypeIncident? = null,
    
    var status: String = "SIGNALE",
    
    // Localisation
    var latitude: Double = 0.0,
    var longitude: Double = 0.0,

    // Incident gravity (1-5). Column kept nullable to accept legacy payloads lacking the field.
    @Column(name = "gravite")
    var severity: Int? = null,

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