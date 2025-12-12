package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "obstacle_voirie")
data class ObstacleVoirie(
    @Id
    @Column(length = 50)
    val id: String, // Ex: "OBS-001"

    var type: String? = null, // 'PONT', 'TUNNEL'

    @Column(name = "valeur_limite")
    var valeurLimite: Double? = null,

    @Column(name = "lat")
    var latitude: Double,

    @Column(name = "long")
    var longitude: Double
)