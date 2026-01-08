package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "materiel_embarque")
data class MaterielEmbarque(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Int? = null,

    @Column(name = "vehicule_id")
    val vehiculeId: Int? = null,

    var nom: String? = null,
    var quantite: Int = 1,
    var description: String? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicule_id", insertable = false, updatable = false)
    var vehicule: Vehicule? = null
)