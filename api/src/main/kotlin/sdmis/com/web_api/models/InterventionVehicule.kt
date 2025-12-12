package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime
import java.io.Serializable

@Embeddable
data class InterventionVehiculeId(
    @Column(name = "intervention_id") var interventionId: Int = 0,
    @Column(name = "vehicule_id") var vehiculeId: Int = 0
) : Serializable

@Entity
@Table(name = "intervention_vehicule")
data class InterventionVehicule(
    @EmbeddedId
    val id: InterventionVehiculeId,

    @Column(name = "role_operationnel")
    var roleOperationnel: String? = "RENFORT",

    @Column(name = "date_depart")
    var dateDepart: LocalDateTime = LocalDateTime.now(),

    @Column(name = "date_arrivee")
    var dateArrivee: LocalDateTime? = null,

    @Column(name = "date_depart_hopital")
    var dateDepartHopital: LocalDateTime? = null,

    @Column(name = "date_liberation")
    var dateLiberation: LocalDateTime? = null
)