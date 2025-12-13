package sdmis.com.web_api.repositories

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import sdmis.com.web_api.models.*

@Repository
interface IncidentRepository : JpaRepository<Incident, Int>

@Repository
interface VehiculeRepository : JpaRepository<Vehicule, Int> {
    // Pour trouver les véhicules dispos
    fun findByDisponibilite(disponibilite: Boolean): List<Vehicule>
}

@Repository
interface InterventionRepository : JpaRepository<Intervention, Int>

@Repository
interface VehiculePositionRepository : JpaRepository<VehiculePosition, Int>

@Repository
interface InterventionVehiculeRepository : JpaRepository<InterventionVehicule, InterventionVehiculeId> {
    fun findByIdInterventionId(interventionId: Int): List<InterventionVehicule>
}

@Repository
interface HistoriqueIncidentRepository : JpaRepository<HistoriqueIncident, Int>

@Repository
interface TypeIncidentRepository : JpaRepository<TypeIncident, Int> {
    fun findByNomIgnoreCase(nom: String): TypeIncident?
}