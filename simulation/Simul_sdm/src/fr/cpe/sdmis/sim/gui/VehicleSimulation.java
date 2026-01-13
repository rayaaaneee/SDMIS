package fr.cpe.sdmis.sim.gui;

import java.awt.Color;
import java.awt.Graphics2D;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import javax.swing.Timer;

import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Vehicle;

/**
 * Simulateur de mouvements réalistes de véhicules d'urgence
 * Simule des déplacements pendant 1 minute avec traces sur la carte
 */
public class VehicleSimulation {
    
    private static final int UPDATE_INTERVAL_MS = 100; // 100ms pour fluidité
    private static final double VEHICLE_SPEED_KMH = 50.0; // Vitesse moyenne 50 km/h
    private static final double SPEED_VARIATION = 0.3; // Variation de ±30%
    private static final long ROUTE_CHECK_INTERVAL = 2000; // Vérifier les routes toutes les 2s
    
    private final List<Vehicle> vehicles;
    private final MapPanel mapPanel;
    private final Random random;
    private Timer simulationTimer;
    private boolean isRunning = false;
    private long lastRouteCheck = 0;
    
    // État de simulation pour chaque véhicule
    private List<VehicleSimulationState> vehicleStates;
    
    public VehicleSimulation(List<Vehicle> vehicles, MapPanel mapPanel) {
        this.vehicles = vehicles;
        this.mapPanel = mapPanel;
        this.random = new Random();
        this.vehicleStates = new ArrayList<>();
    }
    
    /**
     * Démarre la simulation en mode permanent (pour suivi de routes)
     */
    public void startSimulation() {
        if (isRunning) {
            System.out.println("Simulation déjà en cours...");
            return;
        }
        
        System.out.println("🚛 Démarrage de la simulation permanente (suivi de routes activé)");
        isRunning = true;
        
        // Initialiser l'état de chaque véhicule
        initializeVehicleStates();
        
        // Activer les traces sur la carte
        mapPanel.enableTraces(true);
        
        // Démarrer le timer d'animation permanent
        simulationTimer = new Timer(UPDATE_INTERVAL_MS, e -> updateSimulation());
        simulationTimer.start();
        
        System.out.println("✅ Simulation démarrée - Les véhicules suivront automatiquement les routes assignées depuis le frontend");
    }
    
    /**
     * Arrête la simulation et envoie les positions finales à l'API
     */
    public void stopSimulation() {
        if (!isRunning) return;
        
        System.out.println("🏁 Fin de simulation - Envoi des positions finales à l'API");
        isRunning = false;
        
        if (simulationTimer != null) {
            simulationTimer.stop();
        }
        
        // Envoyer les positions finales à l'API
        sendFinalPositionsToAPI();
        
        // Désactiver les traces après 5 secondes pour voir le résultat
        Timer traceTimer = new Timer(5000, e -> mapPanel.enableTraces(false));
        traceTimer.setRepeats(false);
        traceTimer.start();
    }
    
    /**
     * Initialise l'état de simulation pour chaque véhicule
     */
    private void initializeVehicleStates() {
        vehicleStates.clear();
        
        for (Vehicle vehicle : vehicles) {
            VehicleSimulationState state = new VehicleSimulationState();
            state.vehicle = vehicle;
            state.startPosition = new GeoPoint(
                vehicle.getPosition().getLongitude(),
                vehicle.getPosition().getLatitude()
            );
            
            // Générer une destination aléatoire dans un rayon de 2km
            generateRandomDestination(state);
            
            // Vitesse aléatoire réaliste (40-60 km/h)
            state.currentSpeed = VEHICLE_SPEED_KMH * (1.0 + (random.nextDouble() - 0.5) * SPEED_VARIATION);
            
            // Direction initiale vers la destination
            calculateDirection(state);
            
            vehicleStates.add(state);
            
            System.out.println("🎯 " + vehicle.getId() + " : " + 
                state.startPosition + " → " + state.destination + 
                " (vitesse: " + String.format("%.1f", state.currentSpeed) + " km/h)");
        }
    }
    
    /**
     * Met à jour la simulation (appelé toutes les 100ms)
     */
    private void updateSimulation() {
        // Vérifier périodiquement si de nouvelles routes ont été assignées
        long currentTime = System.currentTimeMillis();
        if (currentTime - lastRouteCheck > ROUTE_CHECK_INTERVAL) {
            checkForNewRouteAssignments();
            lastRouteCheck = currentTime;
        }
        
        // Mettre à jour chaque véhicule
        for (VehicleSimulationState state : vehicleStates) {
            updateVehiclePosition(state);
        }
        
        // Rafraîchir la carte avec dessin des routes
        mapPanel.repaint();
    }
    
    /**
     * Dessine les routes actives sur la carte
     * Appelée par le paintComponent de MapPanel
     */
    public void drawActiveRoutes(Graphics2D g2d) {
        if (!(mapPanel instanceof VehicleMapPanel)) return;
        
        VehicleMapPanel vehicleMap = (VehicleMapPanel) mapPanel;
        for (VehicleSimulationState state : vehicleStates) {
            if (state.followingRoute && state.routeWaypoints != null && !state.routeWaypoints.isEmpty()) {
                // Dessiner la route en bleu
                vehicleMap.drawRoute(g2d, state.routeWaypoints, new Color(30, 144, 255, 200));  // Dodger Blue semi-transparent
            }
        }
    }
    
    /**
     * Met à jour la position d'un véhicule
     */
    private void updateVehiclePosition(VehicleSimulationState state) {
        // Vérifier si le véhicule est arrivé à un incident
        checkIncidentArrival(state);
        
        // Si le véhicule est arrêté à un incident, ne pas le bouger
        if (state.isAtIncident) return;
        
        // Si le véhicule suit une route calculée
        if (state.followingRoute && state.routeWaypoints != null && !state.routeWaypoints.isEmpty()) {
            updateVehicleFollowingRoute(state);
            return;
        }
        
        // Comportement normal (code existant)
        // Calculer la distance parcourue en 100ms
        double timeStep = UPDATE_INTERVAL_MS / 1000.0 / 3600.0; // Convertir en heures
        double distanceKm = state.currentSpeed * timeStep;
        
        // Convertir en degrés (approximation : 1° ≈ 111 km)
        double distanceDegrees = distanceKm / 111.0;
        
        // Calculer la nouvelle position
        double newLon = state.vehicle.getPosition().getLongitude() + 
                       Math.cos(state.direction) * distanceDegrees;
        double newLat = state.vehicle.getPosition().getLatitude() + 
                       Math.sin(state.direction) * distanceDegrees;
        
        // Ajouter de la variation seulement si pas en mission urgente
        if (!state.isOnMission) {
            addRealisticVariation(state);
        }
        
        // Vérifier si on approche de la destination
        double distanceToDestination = calculateDistance(
            newLon, newLat,
            state.destination.getLongitude(), state.destination.getLatitude()
        );
        
        // Si on est proche de la destination ET pas en mission, générer une nouvelle destination
        if (distanceToDestination < 0.005 && !state.isOnMission) { // ~500m
            generateRandomDestination(state);
            calculateDirection(state);
        }
        
        // Mettre à jour la position du véhicule (SANS envoyer à l'API pour l'instant)
        state.vehicle.setPosition(newLon, newLat, false);
        
        // Ajouter à la trace
        mapPanel.addTracePoint(state.vehicle, new GeoPoint(newLon, newLat));
    }
    
    /**
     * Ajoute des variations réalistes au mouvement
     */
    private void addRealisticVariation(VehicleSimulationState state) {
        // Variation de vitesse (accélération/décélération)
        double speedChange = (random.nextDouble() - 0.5) * 5.0; // ±2.5 km/h
        state.currentSpeed = Math.max(20.0, Math.min(80.0, state.currentSpeed + speedChange));
        
        // Variation de direction (virages légers)
        double directionChange = (random.nextDouble() - 0.5) * 0.2; // ±0.1 radians
        state.direction += directionChange;
        
        // Recalculer la direction vers la destination de temps en temps
        if (random.nextDouble() < 0.1) { // 10% de chance
            calculateDirection(state);
        }
    }
    
    /**
     * Mise à jour spécifique pour un véhicule suivant une route calculée
     */
    private void updateVehicleFollowingRoute(VehicleSimulationState state) {
        // Calculer la distance parcourue
        double timeStep = UPDATE_INTERVAL_MS / 1000.0 / 3600.0;
        double distanceKm = state.currentSpeed * timeStep;
        double distanceDegrees = distanceKm / 111.0;
        
        // Calculer nouvelle position
        double newLon = state.vehicle.getPosition().getLongitude() + 
                       Math.cos(state.direction) * distanceDegrees;
        double newLat = state.vehicle.getPosition().getLatitude() + 
                       Math.sin(state.direction) * distanceDegrees;
        
        // Vérifier si proche du waypoint actuel
        GeoPoint currentWaypoint = state.routeWaypoints.get(state.currentWaypointIndex);
        double distanceToWaypoint = calculateDistance(
            newLon, newLat,
            currentWaypoint.getLongitude(), currentWaypoint.getLatitude()
        );
        
        // Si proche du waypoint (< 50m)
        if (distanceToWaypoint < 0.0005) {
            state.currentWaypointIndex++;
            
            // Si tous les waypoints sont atteints
            if (state.currentWaypointIndex >= state.routeWaypoints.size()) {
                System.out.println("✅ Véhicule " + state.vehicle.getId() + " a terminé la route");
                state.followingRoute = false;
                checkIncidentArrival(state);
                return;
            }
            
            // Passer au waypoint suivant
            GeoPoint nextWaypoint = state.routeWaypoints.get(state.currentWaypointIndex);
            state.destination = nextWaypoint;
            calculateDirection(state);
            
            System.out.println("📍 " + state.vehicle.getId() + " waypoint " 
                + state.currentWaypointIndex + "/" + state.routeWaypoints.size());
        }
        
        // Mettre à jour la position
        state.vehicle.setPosition(newLon, newLat, false);
        mapPanel.addTracePoint(state.vehicle, new GeoPoint(newLon, newLat));
    }
    
    /**
     * Génère une destination aléatoire dans un rayon réaliste
     */
    private void generateRandomDestination(VehicleSimulationState state) {
        double currentLon = state.vehicle.getPosition().getLongitude();
        double currentLat = state.vehicle.getPosition().getLatitude();
        
        // Rayon de 1-3 km (en degrés)
        double radius = (1.0 + random.nextDouble() * 2.0) / 111.0; // 1-3 km
        double angle = random.nextDouble() * 2 * Math.PI;
        
        double destLon = currentLon + Math.cos(angle) * radius;
        double destLat = currentLat + Math.sin(angle) * radius;
        
        state.destination = new GeoPoint(destLon, destLat);
    }
    
    /**
     * Calcule la direction vers la destination
     */
    private void calculateDirection(VehicleSimulationState state) {
        double currentLon = state.vehicle.getPosition().getLongitude();
        double currentLat = state.vehicle.getPosition().getLatitude();
        
        double deltaLon = state.destination.getLongitude() - currentLon;
        double deltaLat = state.destination.getLatitude() - currentLat;
        
        state.direction = Math.atan2(deltaLat, deltaLon);
    }
    
    /**
     * Calcule la distance entre deux points en degrés
     */
    private double calculateDistance(double lon1, double lat1, double lon2, double lat2) {
        double deltaLon = lon2 - lon1;
        double deltaLat = lat2 - lat1;
        return Math.sqrt(deltaLon * deltaLon + deltaLat * deltaLat);
    }
    
    /**
     * Dirige le véhicule le plus proche vers un incident spécifique
     * Cette méthode peut être appelée pendant la simulation
     */
    public void sendNearestVehicleToIncident(fr.cpe.sdmis.sim.model.Incident incident) {
        if (!isRunning) {
            System.out.println("⚠️ Aucune simulation en cours - impossible de rediriger un véhicule");
            return;
        }
        
        if (incident == null) {
            System.out.println("⚠️ Incident null - impossible de rediriger un véhicule");
            return;
        }
        
        System.out.println("🚨 Recherche du véhicule le plus proche de l'incident #" + incident.getId());
        
        // Trouver le véhicule le plus proche
        VehicleSimulationState nearestVehicleState = null;
        double minDistance = Double.MAX_VALUE;
        
        GeoPoint incidentPos = incident.getPosition();
        
        for (VehicleSimulationState state : vehicleStates) {
            GeoPoint vehiclePos = state.vehicle.getPosition();
            double distance = calculateDistance(
                vehiclePos.getLongitude(), vehiclePos.getLatitude(),
                incidentPos.getLongitude(), incidentPos.getLatitude()
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                nearestVehicleState = state;
            }
        }
        
        if (nearestVehicleState != null) {
            // Rediriger le véhicule vers l'incident
            nearestVehicleState.destination = new GeoPoint(
                incidentPos.getLongitude(),
                incidentPos.getLatitude()
            );
            
            // Recalculer la direction
            calculateDirection(nearestVehicleState);
            
            // Augmenter la vitesse (urgence)
            nearestVehicleState.currentSpeed = Math.min(80.0, nearestVehicleState.currentSpeed * 1.3);
            
            // Marquer comme en mission
            nearestVehicleState.isOnMission = true;
            nearestVehicleState.targetIncident = incident;
            nearestVehicleState.missionStartTime = System.currentTimeMillis(); // Enregistrer le temps de début
            
            double distanceKm = minDistance * 111.0; // Conversion approximative en km
            
            System.out.println("🚛➡️🚨 " + nearestVehicleState.vehicle.getId() + 
                " redirigé vers incident #" + incident.getId() + 
                " (distance: " + String.format("%.2f", distanceKm) + " km)");
            
            System.out.println("🏃 Vitesse augmentée à " + 
                String.format("%.1f", nearestVehicleState.currentSpeed) + " km/h (urgence)");
        } else {
            System.out.println("❌ Aucun véhicule disponible pour l'incident #" + incident.getId());
        }
    }
    
    /**
     * Envoie un véhicule vers un incident en suivant une route pré-calculée depuis l'API
     * La route a été calculée par le frontend avec Google Maps
     */
    public void sendVehicleWithRoute(int vehicleId, fr.cpe.sdmis.sim.model.Incident incident) {
        if (!isRunning) {
            System.out.println("⚠️ Aucune simulation en cours - impossible de rediriger un véhicule");
            return;
        }
        
        System.out.println("🛣️ Récupération route pour véhicule " + vehicleId + "...");
        
        // Récupérer la route depuis l'API
        fr.cpe.sdmis.sim.model.Route route = fr.cpe.sdmis.sim.api.ApiClient.getVehicleRoute(vehicleId);
        
        if (route == null) {
            System.out.println("⚠️ Pas de route trouvée, utilisation méthode classique");
            sendNearestVehicleToIncident(incident);
            return;
        }
        
        // Trouver le véhicule dans la simulation
        VehicleSimulationState vehicleState = null;
        for (VehicleSimulationState state : vehicleStates) {
            if (state.vehicle.getDatabaseId() == vehicleId) {
                vehicleState = state;
                break;
            }
        }
        
        if (vehicleState == null) {
            System.out.println("❌ Véhicule " + vehicleId + " non trouvé dans la simulation");
            return;
        }
        
        // Configurer la route
        vehicleState.routeWaypoints = new ArrayList<>(route.getWaypoints());
        vehicleState.currentWaypointIndex = 0;
        vehicleState.followingRoute = true;
        vehicleState.isOnMission = true;
        vehicleState.targetIncident = incident;
        vehicleState.missionStartTime = System.currentTimeMillis();
        
        // Définir la première destination (premier waypoint)
        if (!vehicleState.routeWaypoints.isEmpty()) {
            GeoPoint firstWaypoint = vehicleState.routeWaypoints.get(0);
            vehicleState.destination = firstWaypoint;
            calculateDirection(vehicleState);
        }
        
        // Augmenter la vitesse (urgence)
        vehicleState.currentSpeed = Math.min(80.0, vehicleState.currentSpeed * 1.5);
        
        System.out.println("🛣️ Véhicule " + vehicleState.vehicle.getId() + " suit la route calculée: " 
            + route.getWaypoints().size() + " points, " 
            + String.format("%.2f", route.getDistanceKm()) + " km, "
            + String.format("%.1f", route.getDurationMinutes()) + " min");
    }
    
    /**
     * Vérifie si un véhicule a atteint sa destination d'incident
     */
    private void checkIncidentArrival(VehicleSimulationState state) {
        if (!state.isOnMission || state.targetIncident == null) return;
        
        GeoPoint vehiclePos = state.vehicle.getPosition();
        GeoPoint incidentPos = state.targetIncident.getPosition();
        
        double distance = calculateDistance(
            vehiclePos.getLongitude(), vehiclePos.getLatitude(),
            incidentPos.getLongitude(), incidentPos.getLatitude()
        );
        
        // Si le véhicule est arrivé sur l'incident (moins de 100m)
        if (distance < 0.001) { // ~100m
            // Calculer le temps de trajet
            long currentTime = System.currentTimeMillis();
            long travelTime = currentTime - state.missionStartTime;
            double travelTimeSeconds = travelTime / 1000.0;
            
            System.out.println("🎯✅ " + state.vehicle.getId() + 
                " est arrivé sur l'incident #" + state.targetIncident.getId() + 
                " ! Temps de trajet: " + String.format("%.1f", travelTimeSeconds) + " secondes");
            
            // Arrêter le véhicule définitivement sur l'incident
            state.currentSpeed = 0.0;
            state.isOnMission = false;
            state.arrivalTime = currentTime;
            state.isAtIncident = true;
            state.hasArrived = true; // Nouveau flag pour indiquer l'arrivée
            
            // Afficher un message dans l'interface utilisateur
            showArrivalMessage(state.vehicle, state.targetIncident, travelTimeSeconds);
            
            // NE PLUS FAIRE REPARTIR LE VÉHICULE AUTOMATIQUEMENT
            // Le véhicule reste sur place jusqu'à intervention manuelle
        }
    }
    private void sendFinalPositionsToAPI() {
        for (VehicleSimulationState state : vehicleStates) {
            Vehicle vehicle = state.vehicle;
            GeoPoint finalPos = vehicle.getPosition();
            
            // Maintenant on envoie vraiment à l'API
            fr.cpe.sdmis.sim.api.ApiClient.updateVehiclePosition(
                vehicle.getDatabaseId(),
                finalPos.getLatitude(),
                finalPos.getLongitude()
            );
            
            System.out.println("📡 Position finale envoyée pour " + vehicle.getId() + 
                " : " + finalPos);
        }
    }
    
    public boolean isRunning() {
        return isRunning;
    }
    
    /**
     * Affiche un message d'arrivée du véhicule à l'incident
     */
    private void showArrivalMessage(Vehicle vehicle, fr.cpe.sdmis.sim.model.Incident incident, double travelTimeSeconds) {
        String message = String.format(
            "🚛✅ ARRIVÉE SUR INCIDENT\n\n" +
            "Véhicule: %s\n" +
            "Incident: #%d (%s)\n" +
            "Temps de trajet: %.1f secondes\n\n" +
            "Le véhicule est maintenant sur place et attend les instructions.",
            vehicle.getId(),
            incident.getId(),
            incident.getType(),
            travelTimeSeconds
        );
        
        // Afficher dans la console avec style
        System.out.println("\n" + "=".repeat(50));
        System.out.println("🚛✅ VÉHICULE ARRIVÉ SUR INCIDENT");
        System.out.println("=".repeat(50));
        System.out.println("Véhicule: " + vehicle.getId());
        System.out.println("Incident: #" + incident.getId() + " (" + incident.getType() + ")");
        System.out.println("Temps de trajet: " + String.format("%.1f", travelTimeSeconds) + " secondes");
        System.out.println("Position: " + vehicle.getPosition().getLongitude() + ", " + vehicle.getPosition().getLatitude());
        System.out.println("Statut: SUR PLACE - En attente d'instructions");
        System.out.println("=".repeat(50) + "\n");
        
        // Afficher aussi dans l'interface utilisateur si possible
        javax.swing.SwingUtilities.invokeLater(() -> {
            javax.swing.JOptionPane.showMessageDialog(
                null,
                message,
                "Véhicule arrivé sur incident",
                javax.swing.JOptionPane.INFORMATION_MESSAGE
            );
        });
    }
    
    /**
     * Permet de faire repartir manuellement un véhicule d'un incident
     */
    public void releaseVehicleFromIncident(Vehicle vehicle) {
        for (VehicleSimulationState state : vehicleStates) {
            if (state.vehicle.equals(vehicle) && state.isAtIncident && state.hasArrived) {
                // Générer une nouvelle destination
                generateRandomDestination(state);
                calculateDirection(state);
                state.currentSpeed = VEHICLE_SPEED_KMH * (1.0 + (random.nextDouble() - 0.5) * SPEED_VARIATION);
                state.isAtIncident = false;
                state.hasArrived = false;
                state.targetIncident = null;
                
                System.out.println("🚛🔄 " + vehicle.getId() + " libéré de l'incident - retour en patrouille");
                break;
            }
        }
    }
    
    /**
     * Retourne la liste des véhicules actuellement sur des incidents
     */
    public List<Vehicle> getVehiclesAtIncidents() {
        List<Vehicle> vehiclesAtIncidents = new ArrayList<>();
        for (VehicleSimulationState state : vehicleStates) {
            if (state.isAtIncident && state.hasArrived) {
                vehiclesAtIncidents.add(state.vehicle);
            }
        }
        return vehiclesAtIncidents;
    }
    
    /**
     * État de simulation pour un véhicule
     */
    private static class VehicleSimulationState {
        Vehicle vehicle;
        GeoPoint startPosition;
        GeoPoint destination;
        double currentSpeed; // km/h
        double direction; // radians
        
        // Nouveaux champs pour les missions d'urgence
        boolean isOnMission = false;
        fr.cpe.sdmis.sim.model.Incident targetIncident = null;
        boolean isAtIncident = false;
        long arrivalTime = 0;
        long missionStartTime = 0; // Nouveau : temps de début de mission
        boolean hasArrived =false; // Nouveau : flag pour indiquer si le véhicule est arrivé
        
        // Nouveaux champs pour suivre une route
        boolean followingRoute = false;
        List<GeoPoint> routeWaypoints = null;
        int currentWaypointIndex = 0;
        boolean routeChecked = false; // Flag pour éviter de vérifier plusieurs fois
    }

    /**
     * Vérifie automatiquement si de nouvelles routes ont été assignées depuis le frontend
     * Cette méthode est appelée périodiquement pendant la simulation
     */
    private void checkForNewRouteAssignments() {
        for (VehicleSimulationState state : vehicleStates) {
            // Si le véhicule suit déjà une route, ne pas vérifier à nouveau
            if (state.followingRoute) {
                continue;
            }
            
            // Essayer de récupérer une route pour ce véhicule
            int vehicleId = state.vehicle.getDatabaseId();
            fr.cpe.sdmis.sim.model.Route route = fr.cpe.sdmis.sim.api.ApiClient.getVehicleRoute(vehicleId);
            
            if (route != null) {
                System.out.println("🎯 ROUTE DÉTECTÉE pour véhicule " + vehicleId + " depuis le frontend!");
                
                // Trouver l'incident correspondant
                fr.cpe.sdmis.sim.model.Incident targetIncident = null;
                for (fr.cpe.sdmis.sim.model.Incident inc : getIncidents()) {
                    if (inc.getId() == route.getIncidentId()) {
                        targetIncident = inc;
                        break;
                    }
                }
                
                if (targetIncident != null) {
                    // Configurer le véhicule pour suivre la route
                    state.routeWaypoints = new ArrayList<>(route.getWaypoints());
                    state.currentWaypointIndex = 0;
                    state.followingRoute = true;
                    state.isOnMission = true;
                    state.targetIncident = targetIncident;
                    state.missionStartTime = System.currentTimeMillis();
                    
                    // Définir la première destination
                    if (!state.routeWaypoints.isEmpty()) {
                        GeoPoint firstWaypoint = state.routeWaypoints.get(0);
                        state.destination = firstWaypoint;
                        calculateDirection(state);
                    }
                    
                    // Augmenter la vitesse (urgence)
                    state.currentSpeed = Math.min(80.0, state.currentSpeed * 1.5);
                    
                    System.out.println("✅ Véhicule " + state.vehicle.getId() + " suit automatiquement la route depuis le frontend: " 
                        + route.getWaypoints().size() + " points, " 
                        + String.format("%.2f", route.getDistanceKm()) + " km");
                } else {
                    System.out.println("⚠️ Incident #" + route.getIncidentId() + " non trouvé pour la route du véhicule " + vehicleId);
                }
            }
        }
    }
    
    private List<fr.cpe.sdmis.sim.model.Incident> getIncidents() {
        return mapPanel.getIncidents();
    }
}