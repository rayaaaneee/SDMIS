package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "hopital")
data class Hopital(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "hopital_id")
    val id: Int? = null,

    var nom: String,
    var latitude: Double,
    var longitude: Double,

    @Column(name = "gere_grands_brules")
    var gereGrandsBrules: Boolean = false,

    @Column(name = "gere_traumatologie")
    var gereTraumatologie: Boolean = true
)