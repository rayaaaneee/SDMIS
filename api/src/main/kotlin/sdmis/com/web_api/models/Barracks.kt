package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "caserne")
data class Barracks(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "caserne_id")
    val id: Int? = null,

    var name: String,
    var latitude: Double,
    var longitude: Double,

    @Column(name = "capacite_parking")
    var parkingCapacity: Int = 10
)