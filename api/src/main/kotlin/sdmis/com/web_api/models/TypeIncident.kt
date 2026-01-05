package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "type_incident")
data class TypeIncident(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "type_id")
    val id: Int? = null,

    var nom: String,
<<<<<<< HEAD

    var categorie: String? = null
)
=======
    var categorie: String? = null // 'INCENDIE', 'SAP', etc.
)
>>>>>>> simulation-JAVA
