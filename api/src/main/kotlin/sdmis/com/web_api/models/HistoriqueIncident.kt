package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "historique_incident")
data class HistoriqueIncident(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Int? = null,

    @Column(name = "incident_id")
    val incidentId: Int,

    @Column(name = "ancien_statut")
    var ancienStatut: String? = null,

    @Column(name = "nouveau_statut")
    var nouveauStatut: String,

    var commentaire: String? = null,

    @Column(name = "timestamp_changement")
    var timestampChangement: LocalDateTime = LocalDateTime.now()
)