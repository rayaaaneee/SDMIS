package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "vehicule_specialite")
data class VehiculeSpecialite(
    @Id
    val id: String, // VSPEC-xxxx

    @ManyToOne
    @JoinColumn(name = "vehicule_id")
    val vehicule: Vehicule,

    @ManyToOne
    @JoinColumn(name = "code")
    val specialite: Specialite
)