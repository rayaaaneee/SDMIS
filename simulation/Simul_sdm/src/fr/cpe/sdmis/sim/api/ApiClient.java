package fr.cpe.sdmis.sim.api;

import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Client pour communiquer avec l'API SDMIS
 * Adapté pour l'API Kotlin/Spring Boot existante
 */
public class ApiClient {
    private static final String API_BASE_URL = "http://localhost:8081/api";
    
    /**
     * Envoie une nouvelle position de véhicule à l'API (format simplifié)
     * @param vehiculeId ID du véhicule dans la base
     * @param latitude Latitude (correspond à Y dans le simulateur)
     * @param longitude Longitude (correspond à X dans le simulateur)
     */
    public static void updateVehiclePosition(int vehiculeId, double latitude, double longitude) {
        // Essayer d'abord l'API simplifiée
        if (updateVehiclePositionSimplified(vehiculeId, latitude, longitude)) {
            return;
        }
        
        // Fallback vers l'ancienne API
        updateVehiclePositionOld(vehiculeId, latitude, longitude);
    }
    
    /**
     * Met à jour la position via l'API simplifiée
     */
    private static boolean updateVehiclePositionSimplified(int vehiculeId, double latitude, double longitude) {
        try {
            URL url = new URL(API_BASE_URL + "/java-simul/vehicles/" + vehiculeId + "/position");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            
            // Format simplifié : {"lat": 45.74, "lon": 4.819}
            String jsonBody = String.format(java.util.Locale.US,
                "{\"lat\": %.6f, \"lon\": %.6f}", 
                latitude, longitude
            );
            
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
            
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG: Envoi vers API simplifiée " + url);
            System.out.println("DEBUG: JSON envoyé: " + jsonBody);
            System.out.println("DEBUG: Code de réponse: " + responseCode);
            
            if (responseCode == 200) {
                System.out.println("✅ Position mise à jour (API simplifiée) pour véhicule " + vehiculeId + 
                                 " : (" + longitude + ", " + latitude + ")");
                return true;
            } else {
                System.err.println("❌ Erreur API simplifiée : " + responseCode);
                return false;
            }
            
        } catch (IOException e) {
            System.err.println("Erreur API simplifiée : " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Fallback vers l'ancienne API
     */
    private static void updateVehiclePositionOld(int vehiculeId, double latitude, double longitude) {
        try {
            URL url = new URL(API_BASE_URL + "/vehicules/" + vehiculeId + "/position");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            
            String jsonBody = String.format(java.util.Locale.US,
                "{\"vehiculeId\": %d, \"latitude\": %.6f, \"longitude\": %.6f}", 
                vehiculeId, latitude, longitude
            );
            
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
            
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG: Fallback vers ancienne API, code: " + responseCode);
            
            if (responseCode == 200) {
                System.out.println("✅ Position mise à jour (ancienne API) pour véhicule " + vehiculeId);
            } else {
                System.err.println("❌ Erreur ancienne API : " + responseCode);
            }
            
        } catch (IOException e) {
            System.err.println("Erreur ancienne API : " + e.getMessage());
        }
    }
    
    /**
     * Crée un nouvel incident dans la base de données
     * @param type Type d'incident (ex: "INCENDIE", "ACCIDENT", "URGENCE_MEDICALE")
     * @param latitude Latitude de l'incident
     * @param longitude Longitude de l'incident
     * @param gravite Gravité de 1 (faible) à 5 (critique)
     * @return ID de l'incident créé ou -1 en cas d'erreur
     */
    public static int createIncident(String type, double latitude, double longitude, int gravite) {
        try {
            URL url = new URL(API_BASE_URL + "/incidents");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            // Configuration de la requête POST
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            
            // Mapping du type vers type_incident_id (basé sur les données de la BDD)
            int typeIncidentId = mapTypeToId(type);
            
            // Corps de la requête JSON - format CreateIncidentDto
            String jsonBody = String.format(java.util.Locale.US,
                "{\"type_incident_id\": %d, \"latitude\": %.6f, \"longitude\": %.6f, \"gravite\": %d, \"description\": \"%s\"}", 
                typeIncidentId, latitude, longitude, gravite, type
            );
            
            // Envoi des données
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
            
            // Vérification de la réponse
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG INCIDENT: Envoi vers " + url);
            System.out.println("DEBUG INCIDENT: JSON envoyé: " + jsonBody);
            System.out.println("DEBUG INCIDENT: Code de réponse: " + responseCode);
            
            if (responseCode == 201) { // Created
                System.out.println("✅ Incident créé : " + type + " à (" + longitude + ", " + latitude + ") gravité " + gravite);
                
                // Lire la réponse pour récupérer l'ID
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String responseLine;
                    while ((responseLine = br.readLine()) != null) {
                        response.append(responseLine.trim());
                    }
                    // Parsing simple pour récupérer l'ID
                    String responseStr = response.toString();
                    if (responseStr.contains("\"id\":")) {
                        String idStr = responseStr.split("\"id\":")[1].split(",")[0].trim();
                        return Integer.parseInt(idStr);
                    }
                }
                return 1; // ID par défaut si parsing échoue
            } else {
                System.err.println("❌ Erreur création incident : " + responseCode);
                // Lire le message d'erreur
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getErrorStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        System.err.println("Erreur détaillée incident: " + line);
                    }
                } catch (Exception ex) {
                    System.err.println("Impossible de lire l'erreur détaillée incident");
                }
                return -1;
            }
            
        } catch (IOException e) {
            System.err.println("Erreur de connexion à l'API pour incident : " + e.getMessage());
            return -1;
        }
    }
    
    /**
     * Mappe un type d'incident textuel vers l'ID correspondant dans la BDD
     * Basé sur les données de seed de la BDD
     */
    private static int mapTypeToId(String type) {
        switch (type) {
            case "Feu Appartement":
                return 1;
            case "Malaise Cardiaque":
                return 2;
            case "Accident Route":
                return 3;
            case "Fuite Produit Chimique":
                return 4;
            // Compatibilité avec les anciens noms
            case "INCENDIE":
            case "FEU":
                return 1;
            case "URGENCE_MEDICALE":
            case "MALAISE":
            case "SAP":
                return 2;
            case "ACCIDENT":
            case "ROUTIER":
                return 3;
            case "TECHNIQUE":
            case "CHIMIQUE":
                return 4;
            default:
                return 1; // Par défaut : Feu Appartement
        }
    }
    
    /**
     * Récupère toutes les positions des véhicules depuis l'API
     * Utilise la route /vehicules/positions pour récupérer toutes les positions
     * @return JSON string des positions ou null en cas d'erreur
     */
    public static String getAllVehiclePositions() {
        try {
            URL url = new URL(API_BASE_URL + "/vehicules/positions");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            
            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line);
                    }
                    return response.toString();
                }
            } else {
                System.err.println("Erreur récupération positions : " + responseCode);
                return null;
            }
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour récupération positions : " + e.getMessage());
            return null;
        }
    }
    
    /**
     * Récupère les dernières positions des véhicules depuis l'API
     * @return JSON string des dernières positions ou null en cas d'erreur
     */
    public static String getLatestVehiclePositions() {
        try {
            URL url = new URL(API_BASE_URL + "/vehicules/positions/latest");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            
            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line);
                    }
                    return response.toString();
                }
            } else {
                System.err.println("Erreur récupération dernières positions : " + responseCode);
                return null;
            }
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour récupération dernières positions : " + e.getMessage());
            return null;
        }
    }
    
    /**
     * Récupère tous les incidents depuis l'API
     * @return JSON string des incidents ou null en cas d'erreur
     */
    public static String getAllIncidents() {
        try {
            URL url = new URL(API_BASE_URL + "/incidents");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            
            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line);
                    }
                    return response.toString();
                }
            } else {
                System.err.println("Erreur récupération incidents : " + responseCode);
                return null;
            }
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour récupération incidents : " + e.getMessage());
            return null;
        }
    }
    
    /**
     * Met à jour un incident existant
     * @param incidentId ID de l'incident à modifier
     * @param gravite Nouvelle gravité
     * @param statut Nouveau statut
     * @return true si succès, false sinon
     */
    public static boolean updateIncident(int incidentId, int gravite, String statut) {
        try {
            URL url = new URL(API_BASE_URL + "/incidents/" + incidentId);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("PUT");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            
            // Corps JSON avec les nouvelles données - format Map attendu par l'API
            String jsonBody = String.format(java.util.Locale.US,
                "{\"gravite\": %d, \"statut\": \"%s\"}", 
                gravite, statut
            );
            
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
            
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG UPDATE INCIDENT: Code " + responseCode + " pour incident " + incidentId);
            
            if (responseCode == 200) {
                System.out.println("✅ Incident " + incidentId + " mis à jour: gravité " + gravite + ", statut " + statut);
                return true;
            } else {
                System.err.println("❌ Erreur mise à jour incident : " + responseCode);
                // Lire le message d'erreur
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getErrorStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        System.err.println("Erreur détaillée: " + line);
                    }
                } catch (Exception ex) {
                    // Ignore
                }
                return false;
            }
            
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour mise à jour incident : " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Supprime un incident
     * @param incidentId ID de l'incident à supprimer
     * @return true si succès, false sinon
     */
    public static boolean deleteIncident(int incidentId) {
        try {
            URL url = new URL(API_BASE_URL + "/incidents/" + incidentId);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("DELETE");
            
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG DELETE INCIDENT: Code " + responseCode + " pour incident " + incidentId);
            
            if (responseCode == 204) { // No Content
                System.out.println("✅ Incident " + incidentId + " supprimé");
                return true;
            } else {
                System.err.println("❌ Erreur suppression incident : " + responseCode);
                return false;
            }
            
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour suppression incident : " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Initialise les positions des véhicules dans la base de données
     * Utilise la route /vehicules/init-positions de l'API
     * @return true si succès, false sinon
     */
    public static boolean initializeVehiclePositions() {
        try {
            URL url = new URL(API_BASE_URL + "/vehicules/init-positions");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG INIT POSITIONS: Code " + responseCode);
            
            if (responseCode == 200) {
                System.out.println("✅ Positions des véhicules initialisées");
                
                // Lire la réponse pour voir combien de positions ont été créées
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line);
                    }
                    System.out.println("Réponse init positions: " + response.toString());
                }
                return true;
            } else {
                System.err.println("❌ Erreur initialisation positions : " + responseCode);
                return false;
            }
            
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour initialisation positions : " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Récupère tous les véhicules depuis l'API simplifiée pour le simulateur
     * @return JSON string des véhicules ou null en cas d'erreur
     */
    public static String getAllVehicles() {
        try {
            URL url = new URL(API_BASE_URL + "/java-simul/vehicles");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            
            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line);
                    }
                    return response.toString();
                }
            } else {
                System.err.println("Erreur récupération véhicules : " + responseCode);
                // Fallback vers l'ancienne API
                return getAllVehiclesOld();
            }
        } catch (IOException e) {
            System.err.println("Erreur de connexion pour récupération véhicules : " + e.getMessage());
            // Fallback vers l'ancienne API
            return getAllVehiclesOld();
        }
    }
    
    /**
     * Fallback vers l'ancienne API des véhicules (maintenant public pour accès direct)
     */
    public static String getAllVehiclesOld() {
        try {
            URL url = new URL(API_BASE_URL + "/vehicules");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            
            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line);
                    }
                    return response.toString();
                }
            }
        } catch (IOException e) {
            System.err.println("Erreur fallback véhicules : " + e.getMessage());
        }
        return null;
    }
    
    /**
     * Récupère tous les véhicules avec leurs dernières positions (alias pour compatibilité)
     * @return JSON string des véhicules avec positions ou null en cas d'erreur
     */
    public static String getVehiclesWithPositions() {
        return getAllVehicles(); // Maintenant la route /vehicules retourne déjà les positions
    }
}