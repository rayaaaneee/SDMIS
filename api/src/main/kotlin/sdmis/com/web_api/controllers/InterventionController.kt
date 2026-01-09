package sdmis.com.web_api.controllers

import jakarta.transaction.Transactional
import org.springframework.web.bind.annotation.*
import org.springframework.http.ResponseEntity
import org.springframework.http.HttpStatus
import sdmis.com.web_api.models.*
import sdmis.com.web_api.repositories.*
import java.time.LocalDateTime
import sdmis.com.web_api.models.HistoriqueIncident
import sdmis.com.web_api.repositories.HistoriqueIncidentRepository
import sdmis.com.web_api.services.IncidentWsPublisher

data class CreateInterventionRequest(
    val incident_id: Int,
    val vehicule_ids: List<Int>,
    val hopital_id: Int? = null,
    val decision_auto: Boolean = false
)

@RestController
@RequestMapping("/api/interventions")
@CrossOrigin(origins = ["http://localhost:5173", "http://localhost:3000", "http://localhost"])
class InterventionController(
    private val intervRepo: InterventionRepository,
    private val incidentRepo: IncidentRepository,
    private val vehicleRepo: VehicleRepository,
    private val lienRepo: InterventionVehicleRepository,
    private val historiqueRepo: HistoriqueIncidentRepository,
    private val hopitalRepo: HopitalRepository,
    private val incidentWsPublisher: IncidentWsPublisher
) {

    @GetMapping
    fun getAll() = intervRepo.findAll()

    @PostMapping
    @Transactional
    fun create(@RequestBody req: CreateInterventionRequest): ResponseEntity<Any> {
        // 1. Vérif Incident
        val incident = incidentRepo.findById(req.incident_id).orElse(null)
            ?: return ResponseEntity.badRequest().body("Incident introuvable")

        // 2. Vérif Hôpital (si fourni)
        var hopital: Hopital? = null
        if (req.hopital_id != null) {
            hopital = hopitalRepo.findById(req.hopital_id).orElse(null)
        }

        // 3. Création Intervention
        val interv = Intervention(
            incidentId = req.incident_id,
            hopitalDestination = hopital, // Lien BDD
            status = "EN_COURS",
            startDate = LocalDateTime.now(),
            decisionAuto = req.decision_auto
        )
        val savedInterv = intervRepo.save(interv)

        // 4. Affectation Véhicules
        val assignedVehicules = mutableListOf<Int>()

        // Note: Si decision_auto est TRUE, c'est ici qu'il faudrait appeler
        // un service de calcul (basé sur RegleEngagement) pour choisir les véhicules
        // automatiquement au lieu de prendre req.vehicule_ids.

        for (vid in req.vehicule_ids) {
            val v = vehicleRepo.findById(vid).orElse(null)
            if (v != null && v.availability) {
                // Création lien N-N
                val lien = InterventionVehicle(
                    id = InterventionVehicleId(savedInterv.id!!, v.id!!),
                    departureDate = LocalDateTime.now(),
                    operationalRole = "PRIMAIRE" // Premier départ
                )
                lienRepo.save(lien)

                // Update Véhicule
                v.availability = false
                v.status = "EN_ROUTE_INTERVENTION"
                vehicleRepo.save(v)
                assignedVehicules.add(v.id!!)
            }
        }

        // Update incident status to EN_COURS and track history if changed
        val previousStatus = incident.status
        if (previousStatus != "EN_COURS") {
            historiqueRepo.save(
                HistoriqueIncident(
                    incidentId = incident.id!!,
                    previousStatus = previousStatus,
                    newStatus = "EN_COURS"
                )
            )
        }
        incident.status = "EN_COURS"
        val savedIncident = incidentRepo.save(incident)
        // Broadcast the change so clients update in real time
        incidentWsPublisher.publishIncidentChanged(savedIncident)

        return ResponseEntity.ok(mapOf(
            "message" to "Intervention créée",
            "intervention_id" to savedInterv.id,
            "vehicules_assignes" to assignedVehicules,
            "hopital" to hopital?.nom
        ))
    }

    // NOUVELLE ROUTE : Ajouter un véhicule en renfort sur une intervention existante
    @PostMapping("/{id}/vehicules/{vehiculeId}")
    @Transactional
    fun addVehiculeToIntervention(@PathVariable id: Int, @PathVariable vehiculeId: Int): ResponseEntity<Any> {
        val interv = intervRepo.findById(id).orElse(null) ?: return ResponseEntity.notFound().build()
        val v = vehicleRepo.findById(vehiculeId).orElse(null) ?: return ResponseEntity.notFound().build()

        if (!v.availability) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(mapOf("error" to "Véhicule non disponible"))
        }

        // Création du lien
        val lien = InterventionVehicle(
            id = InterventionVehicleId(interv.id!!, v.id!!),
            departureDate = LocalDateTime.now(),
            operationalRole = "RENFORT"
        )
        lienRepo.save(lien)

        // Mise à jour du véhicule
        v.availability = false
        v.status = "EN_ROUTE_RENFORT"
        vehicleRepo.save(v)

        return ResponseEntity.ok(mapOf("message" to "Véhicule ${v.id} ajouté en renfort"))
    }

    // NOUVELLE ROUTE : Retirer un véhicule d'une intervention (Libération anticipée)
    @DeleteMapping("/{id}/vehicules/{vehiculeId}")
    @Transactional
    fun removeVehiculeFromIntervention(@PathVariable id: Int, @PathVariable vehiculeId: Int): ResponseEntity<Any> {
        val lienId = InterventionVehicleId(id, vehiculeId)

        if (!lienRepo.existsById(lienId)) {
            return ResponseEntity.notFound().build()
        }

        // On supprime le lien (ou on pourrait mettre une date d'arrivée pour garder l'historique,
        // mais ici on supprime le lien actif pour simplifier la logique "en cours")
        // Pour une vraie traçabilité, il faudrait une table historique séparée ou ne pas supprimer la ligne mais mettre dateArrivee.
        // Ici, pour coller à la demande "supprimer/changer", on va libérer le véhicule.

        // Option 1: Suppression physique (le véhicule n'est plus lié)
        // lienRepo.deleteById(lienId)

        // Option 2 (Meilleure pour l'historique): On met à jour la date d'arrivée du lien pour dire "il a fini"
        val lien = lienRepo.findById(lienId).get()
        lien.arrivalDate = LocalDateTime.now()
        lienRepo.save(lien)

        // Libération du véhicule
        val v = vehicleRepo.findById(vehiculeId).orElseThrow()
        v.availability = true
        v.status = "CASERNE" // Retour disponible
        vehicleRepo.save(v)

        return ResponseEntity.ok(mapOf("message" to "Véhicule ${v.id} libéré de l'intervention"))
    }

    @PutMapping("/{id}/cloturer")
    @Transactional
    fun cloturer(@PathVariable id: Int): Any {
        val interv = intervRepo.findById(id).orElseThrow()

        interv.status = "TERMINEE"
        interv.endDate = LocalDateTime.now()
        intervRepo.save(interv)

        // Libération de tous les véhicules
        val liens = lienRepo.findById_InterventionId(id)
        for (lien in liens) {
            if (lien.releaseDate == null) {
                lien.releaseDate = LocalDateTime.now()
                // On met aussi arrivalDate si null pour intégrité
                if (lien.arrivalDate == null) lien.arrivalDate = LocalDateTime.now()

                lienRepo.save(lien)

                val v = vehicleRepo.findById(lien.id.vehicleId).orElseThrow()
                v.availability = true
                v.status = "CASERNE"
                vehicleRepo.save(v)
            }
        }

        // Update Incident
        val incident = incidentRepo.findById(interv.incidentId).orElseThrow()
        if (incident.status != "TERMINE") {
            historiqueRepo.save(HistoriqueIncident(
                incidentId = incident.id!!,
                previousStatus = incident.status,
                newStatus = "TERMINE"
            ))
            incident.status = "TERMINE"
            incidentRepo.save(incident)
        }

        return mapOf("message" to "Intervention terminée")
    }
}