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
    var latitude: Double? = null,
    var longitude: Double? = null,
    var gravite: Int? = null,
    var statut: String = "SIGNALE",

    @Column(name = "timestamp_creation")
    var timestampCreation: LocalDateTime = LocalDateTime.now()
)