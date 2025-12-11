package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "vehicule_position")
data class VehiculePosition(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "pos_id")
    val id: Int? = null,

    @Column(name = "vehicule_id")
    val vehiculeId: Int,

    var latitude: Double,
    var longitude: Double,
    var timestamp: LocalDateTime = LocalDateTime.now()
)