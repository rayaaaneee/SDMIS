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
interface VehiculePositionRepository : JpaRepository<VehiculePosition, Int> {
    fun findByVehiculeIdOrderByTimestampDesc(vehiculeId: Int): List<VehiculePosition>
    
    @org.springframework.data.jpa.repository.Query("""
        SELECT p FROM VehiculePosition p 
        WHERE p.timestamp = (
            SELECT MAX(p2.timestamp) 
            FROM VehiculePosition p2 
            WHERE p2.vehiculeId = p.vehiculeId
        )
    """)
    fun findLatestPositionsByVehicle(): List<VehiculePosition>
}

@Repository
interface InterventionVehiculeRepository : JpaRepository<InterventionVehicule, InterventionVehiculeId> {
    fun findById_InterventionId(interventionId: Int): List<InterventionVehicule>
}

@Repository
interface HistoriqueIncidentRepository : JpaRepository<HistoriqueIncident, Int>

@Repository
interface CaserneRepository : JpaRepository<Caserne, Int>

@Repository
interface TypeIncidentRepository : JpaRepository<TypeIncident, Int>

@Repository
interface HopitalRepository : JpaRepository<Hopital, Int>

@Repository
interface SpecialiteRepository : JpaRepository<Specialite, String>

@Repository
interface RegleEngagementRepository : JpaRepository<RegleEngagement, Int> {
    fun findByTypeIncident(typeIncident: TypeIncident): List<RegleEngagement>}

@Repository
interface LieuRisqueRepository : JpaRepository<LieuRisque, Int>

@Repository
interface PointEauRepository : JpaRepository<PointEau, String>

@Repository
interface ObstacleVoirieRepository : JpaRepository<ObstacleVoirie, String>

@Repository
interface UtilisateurRepository : JpaRepository<Utilisateur, Int> {
    fun findByUsername(username: String): Utilisateur?
}

@Repository
interface MaterielEmbarqueRepository : JpaRepository<MaterielEmbarque, Int> {
    fun findByVehiculeId(vehiculeId: Int): List<MaterielEmbarque>
}

@Repository
interface VehiculeSpecialiteRepository : JpaRepository<VehiculeSpecialite, String>

@Repository
interface IncidentSpecialiteRepository : JpaRepository<IncidentSpecialite, String>

@Repository
interface TypeIncidentRepository : JpaRepository<TypeIncident, Int> {
    fun findByNomIgnoreCase(nom: String): TypeIncident?
}