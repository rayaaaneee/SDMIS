package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "caserne")
data class Caserne(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "caserne_id")
    val id: Int? = null,

    var nom: String,
    var latitude: Double,
    var longitude: Double,

    @Column(name = "capacite_parking")
    var capaciteParking: Int = 10
)