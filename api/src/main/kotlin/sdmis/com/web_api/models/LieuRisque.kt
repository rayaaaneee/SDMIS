package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "lieu_risque")
data class LieuRisque(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "lieu_id")
    val id: Int? = null,

    var nom: String? = null,
    var type: String? = null, // 'SEVESO', 'ERP', 'EHPAD'

    @Column(name = "risque_particulier")
    var risqueParticulier: String? = null,

    var latitude: Double,
    var longitude: Double
)