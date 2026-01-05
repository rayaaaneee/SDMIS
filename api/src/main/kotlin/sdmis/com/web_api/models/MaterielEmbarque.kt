package sdmis.com.web_api.models

import jakarta.persistence.*
import com.fasterxml.jackson.annotation.JsonIgnore

@Entity
@Table(name = "materiel_embarque")
data class MaterielEmbarque(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "materiel_id")
    val id: Int? = null,

    @ManyToOne
    @JoinColumn(name = "vehicule_id", nullable = false)
    @JsonIgnore // Pour éviter la boucle infinie en JSON
    var vehicule: Vehicule,

    var nom: String,
    var quantite: Int = 1
)