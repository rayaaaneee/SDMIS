package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "intervention")
data class Intervention(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "intervention_id")
    val id: Int? = null,

    @Column(name = "incident_id")
    val incidentId: Int,

    @Column(name = "heure_debut")
    var heureDebut: LocalDateTime = LocalDateTime.now(),

    @Column(name = "heure_fin")
    var heureFin: LocalDateTime? = null,

    var statut: String = "EN_COURS",

    @Column(name = "decision_auto")
    var decisionAuto: Boolean = false
)