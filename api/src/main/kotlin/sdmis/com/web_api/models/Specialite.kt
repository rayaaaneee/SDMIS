package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "specialite")
data class Specialite(
    @Id
    @Column(length = 50)
    val code: String, // Ex: "GRIMP"

    var nom: String? = null
)