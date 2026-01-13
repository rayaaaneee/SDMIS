package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "utilisateur")
data class Firefighter(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "utilisateur_id")
    val id: Int? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "caserne_id")
    var barracks: Barracks? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vehicule_id")
    var vehicle: Vehicle? = null,

    @Column(unique = true, nullable = false)
    var username: String,

    var role: String = "USER",
    var surname: String? = null,
    var firstName: String? = null
)