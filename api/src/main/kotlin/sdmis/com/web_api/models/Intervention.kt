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

    // AJOUT : Lien vers l'hôpital
    @ManyToOne
    @JoinColumn(name = "hopital_destination_id")
    var hopitalDestination: Hopital? = null,

    @Column(name = "heure_debut")
    var dateDebut: LocalDateTime = LocalDateTime.now(),

    @Column(name = "heure_fin") // Correspond à date_fin dans le SQL ? attention au nommage
    var dateFin: LocalDateTime? = null,

    var statut: String = "EN_COURS",

    // Note: decision_auto n'est pas dans le SQL 'intervention',
    // On peut le garder en @Transient ou l'ajouter en base si on veut le stocker.
    @Transient
    var decisionAuto: Boolean = false
)