package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "historique_incident")
data class HistoriqueIncident(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "historique_id")
    val id: Int? = null,

    @Column(name = "incident_id")
    val incidentId: Int,

    @Column(name = "ancien_statut")
    val ancienStatut: String?,

    @Column(name = "nouveau_statut")
    val nouveauStatut: String,

    var timestamp: LocalDateTime = LocalDateTime.now()
)