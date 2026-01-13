package sdmis.com.web_api.repositories

import org.junit.jupiter.api.Test
import org.junit.jupiter.api.BeforeEach
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase
import org.springframework.test.context.ActiveProfiles
import sdmis.com.web_api.models.*
import java.time.LocalDateTime
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class VehiclePositionRepositoryTest {

    @Autowired
    private lateinit var entityManager: TestEntityManager

    @Autowired
    private lateinit var posRepo: VehiclePositionRepository

    @Autowired
    private lateinit var vehicleRepo: VehicleRepository

    private lateinit var vehicle1: Vehicle
    private lateinit var vehicle2: Vehicle

    @BeforeEach
    fun setUp() {
        vehicle1 = entityManager.persistAndFlush(
            Vehicle(licensePlate = "AB-123-CD", radioName = "V1", availability = true)
        )
        vehicle2 = entityManager.persistAndFlush(
            Vehicle(licensePlate = "EF-456-GH", radioName = "V2", availability = true)
        )
    }

    @Test
    fun `findByVehicleIdOrderByTimestampDesc returns positions in descending order`() {
        val now = LocalDateTime.now()
        
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle1.id!!, latitude = 45.75, longitude = 4.85, timestamp = now.minusMinutes(30))
        )
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle1.id!!, latitude = 45.76, longitude = 4.86, timestamp = now.minusMinutes(20))
        )
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle1.id!!, latitude = 45.77, longitude = 4.87, timestamp = now.minusMinutes(10))
        )

        val positions = posRepo.findByVehicleIdOrderByTimestampDesc(vehicle1.id!!)

        assertEquals(3, positions.size)
        assertEquals(45.77, positions[0].latitude) // Most recent first
        assertEquals(45.76, positions[1].latitude)
        assertEquals(45.75, positions[2].latitude) // Oldest last
    }

    @Test
    fun `findByVehicleIdOrderByTimestampDesc returns empty for vehicle without positions`() {
        val positions = posRepo.findByVehicleIdOrderByTimestampDesc(999)

        assertTrue(positions.isEmpty())
    }

    @Test
    fun `findLatestPositionsByVehicle returns only latest position per vehicle`() {
        val now = LocalDateTime.now()
        
        // Vehicle 1 positions
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle1.id!!, latitude = 45.75, longitude = 4.85, timestamp = now.minusMinutes(30))
        )
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle1.id!!, latitude = 45.77, longitude = 4.87, timestamp = now.minusMinutes(10))
        )
        
        // Vehicle 2 positions
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle2.id!!, latitude = 45.80, longitude = 4.90, timestamp = now.minusMinutes(20))
        )
        entityManager.persistAndFlush(
            VehiclePosition(vehicleId = vehicle2.id!!, latitude = 45.82, longitude = 4.92, timestamp = now.minusMinutes(5))
        )

        val latestPositions = posRepo.findLatestPositionsByVehicle()

        assertEquals(2, latestPositions.size)
        
        val v1Latest = latestPositions.find { it.vehicleId == vehicle1.id }
        val v2Latest = latestPositions.find { it.vehicleId == vehicle2.id }
        
        assertNotNull(v1Latest)
        assertNotNull(v2Latest)
        assertEquals(45.77, v1Latest.latitude) // Latest for vehicle 1
        assertEquals(45.82, v2Latest.latitude) // Latest for vehicle 2
    }

    @Test
    fun `findLatestPositionsByVehicle returns empty when no positions exist`() {
        val positions = posRepo.findLatestPositionsByVehicle()

        assertTrue(positions.isEmpty())
    }

    @Test
    fun `save creates new position with timestamp`() {
        val position = VehiclePosition(
            vehicleId = vehicle1.id!!,
            latitude = 45.75,
            longitude = 4.85
        )

        val saved = posRepo.save(position)
        entityManager.flush()

        assertNotNull(saved.id)
        assertNotNull(saved.timestamp)
    }
}
