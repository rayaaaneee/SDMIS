package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime
import java.io.Serializable

@Embeddable
data class InterventionVehicleId(
    @Column(name = "intervention_id") var interventionId: Int = 0,
    @Column(name = "vehicule_id") var vehicleId: Int = 0
) : Serializable

@Entity
@Table(name = "intervention_vehicule")
data class InterventionVehicle(
    @EmbeddedId
    val id: InterventionVehicleId,

    @Column(name = "role_operationnel")
    var operationalRole: String? = "RENFORT",

    @Column(name = "date_depart")
    var departureDate: LocalDateTime = LocalDateTime.now(),

    @Column(name = "date_arrivee")
    var arrivalDate: LocalDateTime? = null,

    @Column(name = "date_depart_hopital")
    var hospitalDepartureDate: LocalDateTime? = null,

    @Column(name = "date_liberation")
    var releaseDate: LocalDateTime? = null
)