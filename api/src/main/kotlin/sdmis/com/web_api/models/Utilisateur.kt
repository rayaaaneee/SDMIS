package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "utilisateur")
data class Utilisateur(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "utilisateur_id")
    val id: Int? = null,

    @ManyToOne
    @JoinColumn(name = "caserne_id")
    var caserne: Caserne? = null,

    @Column(unique = true, nullable = false)
    var username: String,

    var role: String = "USER",
    var nom: String? = null,
    var prenom: String? = null
)