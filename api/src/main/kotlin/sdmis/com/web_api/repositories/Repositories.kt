package sdmis.com.web_api.repositories

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import sdmis.com.web_api.models.*

@Repository
interface IncidentRepository : JpaRepository<Incident, Int>

@Repository
interface VehicleRepository : JpaRepository<Vehicle, Int> {
    // Find available vehicles
    fun findByAvailability(availability: Boolean): List<Vehicle>
}

@Repository
interface InterventionRepository : JpaRepository<Intervention, Int>

@Repository
interface VehiclePositionRepository : JpaRepository<VehiclePosition, Int> {
    fun findByVehicleIdOrderByTimestampDesc(vehicleId: Int): List<VehiclePosition>
    
    @org.springframework.data.jpa.repository.Query("""
        SELECT p FROM VehiclePosition p 
        WHERE p.timestamp = (
            SELECT MAX(p2.timestamp) 
            FROM VehiclePosition p2 
            WHERE p2.vehicleId = p.vehicleId
        )
    """)
    fun findLatestPositionsByVehicle(): List<VehiclePosition>
}

@Repository
interface InterventionVehicleRepository : JpaRepository<InterventionVehicle, InterventionVehicleId> {
    fun findById_InterventionId(interventionId: Int): List<InterventionVehicle>
}

@Repository
interface HistoriqueIncidentRepository : JpaRepository<HistoriqueIncident, Int>

@Repository
interface BarracksRepository : JpaRepository<Barracks, Int>

@Repository
interface TypeIncidentRepository : JpaRepository<TypeIncident, Int> {
    fun findByNomIgnoreCase(nom: String): TypeIncident?
}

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
interface FirefighterRepository : JpaRepository<Firefighter, Int> {
    fun findByUsername(username: String): Firefighter?
}

@Repository
interface MaterielEmbarqueRepository : JpaRepository<MaterielEmbarque, Int> {
    fun findByVehiculeId(vehiculeId: Int): List<MaterielEmbarque>
}

@Repository
interface VehiculeSpecialiteRepository : JpaRepository<VehiculeSpecialite, String>

@Repository
interface IncidentSpecialiteRepository : JpaRepository<IncidentSpecialite, String>