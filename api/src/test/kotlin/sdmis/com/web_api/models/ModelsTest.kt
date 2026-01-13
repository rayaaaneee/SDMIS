package sdmis.com.web_api.models

import org.junit.jupiter.api.Test
import java.time.LocalDateTime
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlin.test.assertFalse

class ModelsTest {

    // ===================== INCIDENT MODEL =====================

    @Test
    fun `Incident default values are set correctly`() {
        val incident = Incident(latitude = 45.75, longitude = 4.85)

        assertEquals("SIGNALE", incident.status)
        assertNull(incident.id)
        assertNull(incident.type)
        assertNull(incident.typeIncident)
        assertNull(incident.severity)
        assertEquals(0, incident.besoinEau)
        assertFalse(incident.besoinEchelle)
        assertFalse(incident.besoinMedecin)
        assertNotNull(incident.timestampCreation)
    }

    @Test
    fun `Incident can be created with all properties`() {
        val typeIncident = TypeIncident(id = 1, nom = "Incendie", categorie = "Feu")
        val incident = Incident(
            id = 1,
            type = "Incendie",
            typeIncident = typeIncident,
            status = "EN_COURS",
            latitude = 45.75,
            longitude = 4.85,
            severity = 4,
            besoinEau = 1000,
            besoinEchelle = true,
            besoinMedecin = true
        )

        assertEquals(1, incident.id)
        assertEquals("Incendie", incident.type)
        assertEquals("EN_COURS", incident.status)
        assertEquals(4, incident.severity)
        assertEquals(1000, incident.besoinEau)
        assertTrue(incident.besoinEchelle)
        assertTrue(incident.besoinMedecin)
    }

    @Test
    fun `Incident copy works correctly`() {
        val incident = Incident(id = 1, type = "Test", status = "SIGNALE", latitude = 0.0, longitude = 0.0)
        val copied = incident.copy(status = "TERMINE")

        assertEquals(1, copied.id)
        assertEquals("Test", copied.type)
        assertEquals("TERMINE", copied.status)
    }

    // ===================== VEHICLE MODEL =====================

    @Test
    fun `Vehicle default values are set correctly`() {
        val vehicle = Vehicle()

        assertNull(vehicle.id)
        assertTrue(vehicle.availability)
        assertNull(vehicle.status)
        assertNull(vehicle.licensePlate)
    }

    @Test
    fun `Vehicle can be created with all properties`() {
        val vehicle = Vehicle(
            id = 1,
            barracksId = 1,
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            status = "CASERNE",
            availability = true,
            waterCapacity = 500,
            porteeEchelle = 30,
            estMedicalise = true,
            placesAssis = 6,
            height = 3.5,
            weight = 12000.0,
            latitude = 45.75,
            longitude = 4.85
        )

        assertEquals(1, vehicle.id)
        assertEquals("AB-123-CD", vehicle.licensePlate)
        assertEquals("VSAV-01", vehicle.radioName)
        assertEquals(500, vehicle.waterCapacity)
        assertEquals(30, vehicle.porteeEchelle)
        assertTrue(vehicle.estMedicalise!!)
    }

    // ===================== FIREFIGHTER MODEL =====================

    @Test
    fun `Firefighter can be created with minimal properties`() {
        val firefighter = Firefighter(username = "jdupont")

        assertEquals("jdupont", firefighter.username)
        assertEquals("USER", firefighter.role)
        assertNull(firefighter.id)
        assertNull(firefighter.barracks)
        assertNull(firefighter.firstName)
        assertNull(firefighter.surname)
    }

    @Test
    fun `Firefighter can be created with barracks`() {
        val barracks = Barracks(id = 1, name = "Test", latitude = 0.0, longitude = 0.0)
        val firefighter = Firefighter(
            id = 1,
            username = "jdupont",
            firstName = "Jean",
            surname = "Dupont",
            role = "ADMIN",
            barracks = barracks
        )

        assertEquals(1, firefighter.id)
        assertEquals("Jean", firefighter.firstName)
        assertEquals("ADMIN", firefighter.role)
        assertEquals("Test", firefighter.barracks?.name)
    }

    // ===================== BARRACKS MODEL =====================

    @Test
    fun `Barracks default parking capacity is 10`() {
        val barracks = Barracks(name = "Test", latitude = 0.0, longitude = 0.0)

        assertEquals(10, barracks.parkingCapacity)
    }

    @Test
    fun `Barracks can be created with custom capacity`() {
        val barracks = Barracks(
            id = 1,
            name = "Grande Caserne",
            latitude = 45.75,
            longitude = 4.85,
            parkingCapacity = 25
        )

        assertEquals(25, barracks.parkingCapacity)
    }

    // ===================== INTERVENTION MODEL =====================

    @Test
    fun `Intervention default values are set correctly`() {
        val intervention = Intervention(incidentId = 1)

        assertEquals("EN_COURS", intervention.status)
        assertNull(intervention.id)
        assertNull(intervention.endDate)
        assertNull(intervention.hopitalDestination)
        assertFalse(intervention.decisionAuto)
        assertNotNull(intervention.startDate)
    }

    @Test
    fun `Intervention can be linked to hospital`() {
        val hopital = Hopital(id = 1, nom = "Test", latitude = 0.0, longitude = 0.0)
        val intervention = Intervention(
            id = 1,
            incidentId = 1,
            hopitalDestination = hopital,
            status = "EN_COURS",
            decisionAuto = true
        )

        assertEquals("Test", intervention.hopitalDestination?.nom)
        assertTrue(intervention.decisionAuto)
    }

    // ===================== HOPITAL MODEL =====================

    @Test
    fun `Hopital default values are set correctly`() {
        val hopital = Hopital(nom = "Test", latitude = 0.0, longitude = 0.0)

        assertFalse(hopital.gereGrandsBrules)
        assertTrue(hopital.gereTraumatologie)
    }

    @Test
    fun `Hopital can have specialized services`() {
        val hopital = Hopital(
            id = 1,
            nom = "Centre des Grands Brûlés",
            latitude = 45.75,
            longitude = 4.85,
            gereGrandsBrules = true,
            gereTraumatologie = true
        )

        assertTrue(hopital.gereGrandsBrules)
        assertTrue(hopital.gereTraumatologie)
    }

    // ===================== TYPE INCIDENT MODEL =====================

    @Test
    fun `TypeIncident can be created`() {
        val type = TypeIncident(id = 1, nom = "Incendie", categorie = "Feu")

        assertEquals(1, type.id)
        assertEquals("Incendie", type.nom)
        assertEquals("Feu", type.categorie)
    }

    @Test
    fun `TypeIncident category can be null`() {
        val type = TypeIncident(nom = "Divers")

        assertNull(type.categorie)
    }

    // ===================== VEHICLE POSITION MODEL =====================

    @Test
    fun `VehiclePosition has default timestamp`() {
        val pos = VehiclePosition(vehicleId = 1, latitude = 45.75, longitude = 4.85)

        assertNotNull(pos.timestamp)
        assertEquals(1, pos.vehicleId)
    }

    @Test
    fun `VehiclePosition can have custom timestamp`() {
        val customTime = LocalDateTime.of(2024, 1, 1, 12, 0)
        val pos = VehiclePosition(
            id = 1,
            vehicleId = 1,
            latitude = 45.75,
            longitude = 4.85,
            timestamp = customTime
        )

        assertEquals(customTime, pos.timestamp)
    }

    // ===================== HISTORIQUE INCIDENT MODEL =====================

    @Test
    fun `HistoriqueIncident records status change`() {
        val hist = HistoriqueIncident(
            incidentId = 1,
            previousStatus = "SIGNALE",
            newStatus = "EN_COURS"
        )

        assertEquals(1, hist.incidentId)
        assertEquals("SIGNALE", hist.previousStatus)
        assertEquals("EN_COURS", hist.newStatus)
        assertNotNull(hist.timestampChangement)
    }

    @Test
    fun `HistoriqueIncident can have comment`() {
        val hist = HistoriqueIncident(
            incidentId = 1,
            previousStatus = "EN_COURS",
            newStatus = "TERMINE",
            commentaire = "Intervention terminée avec succès"
        )

        assertEquals("Intervention terminée avec succès", hist.commentaire)
    }

    // ===================== INTERVENTION VEHICLE MODEL =====================

    @Test
    fun `InterventionVehicleId equals works correctly`() {
        val id1 = InterventionVehicleId(1, 2)
        val id2 = InterventionVehicleId(1, 2)
        val id3 = InterventionVehicleId(1, 3)

        assertEquals(id1, id2)
        assertFalse(id1 == id3)
    }

    @Test
    fun `InterventionVehicle default values`() {
        val id = InterventionVehicleId(1, 1)
        val link = InterventionVehicle(id = id)

        assertEquals("RENFORT", link.operationalRole)
        assertNotNull(link.departureDate)
        assertNull(link.arrivalDate)
        assertNull(link.releaseDate)
    }

    @Test
    fun `InterventionVehicle can track dates`() {
        val id = InterventionVehicleId(1, 1)
        val now = LocalDateTime.now()
        val link = InterventionVehicle(
            id = id,
            operationalRole = "PRIMAIRE",
            departureDate = now,
            arrivalDate = now.plusMinutes(10),
            releaseDate = now.plusHours(2)
        )

        assertEquals("PRIMAIRE", link.operationalRole)
        assertNotNull(link.arrivalDate)
        assertNotNull(link.releaseDate)
    }
}
