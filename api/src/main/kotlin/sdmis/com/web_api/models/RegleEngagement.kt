package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "regle_engagement")
data class RegleEngagement(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "regle_id")
    val id: Int? = null,

    @ManyToOne
    @JoinColumn(name = "type_incident_id")
    val typeIncident: TypeIncident,

    @Column(name = "eau_requise")
    val eauRequise: Int = 0,

    @Column(name = "pompiers_min")
    val pompiersMin: Int = 2
)