package sdmis.com.web_api.models

import jakarta.persistence.*
import com.fasterxml.jackson.annotation.JsonProperty

@Entity
@Table(name = "type_incident")
data class TypeIncident(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "type_id")
    val id: Int? = null,

    @JsonProperty("name")
    var nom: String,
    
    @JsonProperty("category")
    var categorie: String? = null
)