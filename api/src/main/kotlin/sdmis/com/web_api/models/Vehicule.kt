package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule")
data class Vehicule(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicule_id")
    val id: Int? = null,

    var type: String? = null,
    var disponibilite: Boolean = true,
    var statut: String = "CASERNE"
)