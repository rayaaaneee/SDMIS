package sdmis.com.web_api.repositories

import org.junit.jupiter.api.Test
import org.junit.jupiter.api.BeforeEach
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase
import org.springframework.test.context.ActiveProfiles
import sdmis.com.web_api.models.*
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class RepositoriesTest {

    @Autowired
    private lateinit var entityManager: TestEntityManager

    @Autowired
    private lateinit var incidentRepo: IncidentRepository

    @Autowired
    private lateinit var vehicleRepo: VehicleRepository

    @Autowired
    private lateinit var firefighterRepo: FirefighterRepository

    @Autowired
    private lateinit var barracksRepo: BarracksRepository

    @Autowired
    private lateinit var typeIncidentRepo: TypeIncidentRepository

    private lateinit var testBarracks: Barracks

    @BeforeEach
    fun setUp() {
        testBarracks = entityManager.persistAndFlush(
            Barracks(name = "Test Caserne", latitude = 45.75, longitude = 4.85)
        )
    }

    // ===================== INCIDENT REPOSITORY =====================

    @Test
    fun `IncidentRepository save and find by id`() {
        val incident = Incident(
            status = "SIGNALE",
            latitude = 45.75,
            longitude = 4.85,
            severity = 3
        )

        val saved = incidentRepo.save(incident)
        entityManager.flush()
        entityManager.clear()

        val found = incidentRepo.findById(saved.id!!).orElse(null)

        assertNotNull(found)
        assertEquals("SIGNALE", found.status)
        assertEquals(3, found.severity)
        assertEquals(45.75, found.latitude)
    }

    @Test
    fun `IncidentRepository findAll returns all incidents`() {
        entityManager.persistAndFlush(
            Incident(status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        )
        entityManager.persistAndFlush(
            Incident(status = "EN_COURS", latitude = 45.76, longitude = 4.86)
        )

        val incidents = incidentRepo.findAll()

        assertTrue(incidents.size >= 2)
    }

    @Test
    fun `IncidentRepository delete removes incident`() {
        val incident = entityManager.persistAndFlush(
            Incident(status = "SIGNALE", latitude = 45.75, longitude = 4.85)
        )

        incidentRepo.delete(incident)
        entityManager.flush()

        val found = incidentRepo.findById(incident.id!!)
        assertTrue(found.isEmpty)
    }

    // ===================== VEHICLE REPOSITORY =====================

    @Test
    fun `VehicleRepository findByAvailability returns available vehicles`() {
        // Use unique license plates with timestamp to avoid conflicts
        val timestamp = System.currentTimeMillis()
        entityManager.persistAndFlush(
            Vehicle(licensePlate = "VH-$timestamp-1", radioName = "V1", availability = true)
        )
        entityManager.persistAndFlush(
            Vehicle(licensePlate = "VH-$timestamp-2", radioName = "V2", availability = false)
        )
        entityManager.persistAndFlush(
            Vehicle(licensePlate = "VH-$timestamp-3", radioName = "V3", availability = true)
        )

        val available = vehicleRepo.findByAvailability(true)
        val unavailable = vehicleRepo.findByAvailability(false)

        // At least 2 available and 1 unavailable from our inserts
        assertTrue(available.size >= 2, "Expected at least 2 available vehicles")
        assertTrue(unavailable.size >= 1, "Expected at least 1 unavailable vehicle")
    }

    @Test
    fun `VehicleRepository save and retrieve vehicle`() {
        val vehicle = Vehicle(
            licensePlate = "AB-123-CD",
            radioName = "VSAV-01",
            status = "CASERNE",
            availability = true,
            waterCapacity = 500,
            latitude = 45.75,
            longitude = 4.85
        )

        val saved = vehicleRepo.save(vehicle)
        entityManager.flush()
        entityManager.clear()

        val found = vehicleRepo.findById(saved.id!!).orElse(null)

        assertNotNull(found)
        assertEquals("AB-123-CD", found.licensePlate)
        assertEquals(500, found.waterCapacity)
    }

    // ===================== FIREFIGHTER REPOSITORY =====================

    @Test
    fun `FirefighterRepository findByUsername finds firefighter`() {
        entityManager.persistAndFlush(
            Firefighter(username = "jdupont", firstName = "Jean", surname = "Dupont", barracks = testBarracks)
        )

        val found = firefighterRepo.findByUsername("jdupont")

        assertNotNull(found)
        assertEquals("Jean", found.firstName)
    }

    @Test
    fun `FirefighterRepository findByUsername returns null when not found`() {
        val found = firefighterRepo.findByUsername("nonexistent")

        assertNull(found)
    }

    @Test
    fun `FirefighterRepository save with barracks relationship`() {
        val firefighter = Firefighter(
            username = "jdupont",
            firstName = "Jean",
            surname = "Dupont",
            role = "FIREFIGHTER",
            barracks = testBarracks
        )

        val saved = firefighterRepo.save(firefighter)
        entityManager.flush()
        entityManager.clear()

        val found = firefighterRepo.findById(saved.id!!).orElse(null)

        assertNotNull(found)
        assertNotNull(found.barracks)
        assertEquals("Test Caserne", found.barracks?.name)
    }

    // ===================== BARRACKS REPOSITORY =====================

    @Test
    fun `BarracksRepository save and retrieve`() {
        val barracks = Barracks(
            name = "Caserne Lyon Nord",
            latitude = 45.80,
            longitude = 4.90,
            parkingCapacity = 15
        )

        val saved = barracksRepo.save(barracks)
        entityManager.flush()
        entityManager.clear()

        val found = barracksRepo.findById(saved.id!!).orElse(null)

        assertNotNull(found)
        assertEquals("Caserne Lyon Nord", found.name)
        assertEquals(15, found.parkingCapacity)
    }

    // ===================== TYPE INCIDENT REPOSITORY =====================

    @Test
    fun `TypeIncidentRepository findByNomIgnoreCase finds by exact name`() {
        entityManager.persistAndFlush(
            TypeIncident(nom = "Incendie", categorie = "Feu")
        )

        val found = typeIncidentRepo.findByNomIgnoreCase("Incendie")

        assertNotNull(found)
        assertEquals("Feu", found.categorie)
    }

    @Test
    fun `TypeIncidentRepository findByNomIgnoreCase is case insensitive`() {
        entityManager.persistAndFlush(
            TypeIncident(nom = "Incendie", categorie = "Feu")
        )

        val found = typeIncidentRepo.findByNomIgnoreCase("INCENDIE")

        assertNotNull(found)
        assertEquals("Incendie", found.nom)
    }

    @Test
    fun `TypeIncidentRepository findByNomIgnoreCase returns null when not found`() {
        val found = typeIncidentRepo.findByNomIgnoreCase("NonExistent")

        assertNull(found)
    }
}
