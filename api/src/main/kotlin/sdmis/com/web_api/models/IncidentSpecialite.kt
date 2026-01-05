package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "incident_specialite")
data class IncidentSpecialite(
    @Id
    val id: String, // ID manuel

    @ManyToOne
    @JoinColumn(name = "incident_id")
    val incident: Incident,

    @ManyToOne
    @JoinColumn(name = "code")
    val specialite: Specialite
)