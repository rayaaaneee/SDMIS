package sdmis.com.web_api.controllers

import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mock
import org.mockito.junit.jupiter.MockitoExtension
import org.mockito.kotlin.*
import sdmis.com.web_api.models.TypeIncident
import sdmis.com.web_api.models.Specialite
import sdmis.com.web_api.repositories.TypeIncidentRepository
import sdmis.com.web_api.repositories.SpecialiteRepository
import kotlin.test.assertEquals

@ExtendWith(MockitoExtension::class)
class ReferentielControllerTest {

    @Mock
    private lateinit var typeIncidentRepo: TypeIncidentRepository

    @Mock
    private lateinit var specialiteRepo: SpecialiteRepository

    private lateinit var controller: ReferentielController

    @BeforeEach
    fun setUp() {
        controller = ReferentielController(typeIncidentRepo, specialiteRepo)
    }

    // ===================== TYPES INCIDENTS =====================

    @Test
    fun `getTypes returns empty list when no types exist`() {
        whenever(typeIncidentRepo.findAll()).thenReturn(emptyList())

        val result = controller.getTypes()

        assertEquals(0, result.size)
        verify(typeIncidentRepo).findAll()
    }

    @Test
    fun `getTypes returns all incident types`() {
        val types = listOf(
            TypeIncident(id = 1, nom = "Incendie", categorie = "Feu"),
            TypeIncident(id = 2, nom = "Accident", categorie = "Secours"),
            TypeIncident(id = 3, nom = "Fuite de gaz", categorie = "Risque technologique")
        )
        whenever(typeIncidentRepo.findAll()).thenReturn(types)

        val result = controller.getTypes()

        assertEquals(3, result.size)
        assertEquals("Incendie", result[0].nom)
        assertEquals("Feu", result[0].categorie)
        assertEquals("Accident", result[1].nom)
        assertEquals("Secours", result[1].categorie)
    }

    // ===================== SPECIALITES =====================

    @Test
    fun `getSpecialites returns empty list when no specialites exist`() {
        whenever(specialiteRepo.findAll()).thenReturn(emptyList())

        val result = controller.getSpecialites()

        assertEquals(0, result.size)
        verify(specialiteRepo).findAll()
    }

    @Test
    fun `getSpecialites returns all specialites`() {
        val specialites = listOf(
            Specialite(code = "SAV", nom = "Secours à victime"),
            Specialite(code = "INC", nom = "Incendie"),
            Specialite(code = "DIV", nom = "Opérations diverses")
        )
        whenever(specialiteRepo.findAll()).thenReturn(specialites)

        val result = controller.getSpecialites()

        assertEquals(3, result.size)
        assertEquals("SAV", result[0].code)
        assertEquals("Secours à victime", result[0].nom)
    }
}
