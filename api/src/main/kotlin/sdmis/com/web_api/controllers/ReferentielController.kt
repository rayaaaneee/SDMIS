package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.repositories.*

@RestController
@RequestMapping("/api/referentiel")
class ReferentielController(
    private val typeIncidentRepo: TypeIncidentRepository,
    private val specialiteRepo: SpecialiteRepository
) {
    @GetMapping("/types-incidents")
    fun getTypes() = typeIncidentRepo.findAll()

    @GetMapping("/specialites")
    fun getSpecialites() = specialiteRepo.findAll()
}