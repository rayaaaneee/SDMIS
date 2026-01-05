package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "point_eau")
data class PointEau(
    @Id
    @Column(length = 50)
    val id: String, // Ex: "PEI-001"

    var type: String? = null, // 'POTEAU', 'BOUCHE'

    @Column(name = "debit_m3h")
    var debit: Int? = null,

    @Column(name = "en_service")
    var enService: Boolean = true,

    @Column(name = "lat")
    var latitude: Double,

    @Column(name = "long")
    var longitude: Double
)