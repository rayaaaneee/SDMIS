package fr.cpe.sdmis.sim.api;

import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Client pour communiquer avec l'API SDMIS
 */
public class ApiClient {
    private static final String API_BASE_URL = "http://localhost:8081/api";
    
    /**
     * Envoie une nouvelle position de véhicule à l'API
     * @param vehiculeId ID du véhicule dans la base
     * @param latitude Latitude (correspond à Y dans le simulateur)
     * @param longitude Longitude (correspond à X dans le simulateur)
     */
    public static void updateVehiclePosition(int vehiculeId, double latitude, double longitude) {
        try {
            URL url = new URL(API_BASE_URL + "/vehicules/" + vehiculeId + "/position");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            // Configuration de la requête POST
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            
            // Corps de la requête JSON - format attendu par VehiculePosition
            // Utiliser le format anglais (point décimal) pour l'API
            String jsonBody = String.format(java.util.Locale.US,
                "{\"vehiculeId\": %d, \"latitude\": %.6f, \"longitude\": %.6f}", 
                vehiculeId, latitude, longitude
            );
            
            // Envoi des données
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
            
            // Vérification de la réponse
            int responseCode = conn.getResponseCode();
            System.out.println("DEBUG: Envoi vers " + url);
            System.out.println("DEBUG: JSON envoyé: " + jsonBody);
            System.out.println("DEBUG: Code de réponse: " + responseCode);
            
            if (responseCode == 200) {
                System.out.println("✅ Position mise à jour pour véhicule " + vehiculeId + 
                                 " : (" + longitude + ", " + latitude + ")");
            } else {
                System.err.println("❌ Erreur API : " + responseCode);
                // Lire le message d'erreur
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getErrorStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        System.err.println("Erreur détaillée: " + line);
                    }
                } catch (Exception ex) {
                    System.err.println("Impossible de lire l'erreur détaillée");
                }
            }
            
        } catch (IOException e) {
            System.err.println("Erreur de connexion à l'API : " + e.getMessage());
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
            
            // Corps de la requête JSON - format anglais pour les décimaux
            String jsonBody = String.format(java.util.Locale.US,
                "{\"type\": \"%s\", \"latitude\": %.6f, \"longitude\": %.6f, \"gravite\": %d, \"statut\": \"SIGNALE\"}", 
                type, latitude, longitude, gravite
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
                
                // Lire la réponse pour récupérer l'ID (optionnel)
                try (java.io.BufferedReader br = new java.io.BufferedReader(
                        new java.io.InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String responseLine;
                    while ((responseLine = br.readLine()) != null) {
                        response.append(responseLine.trim());
                    }
                    // Parsing simple pour récupérer l'ID (format JSON basique)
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
     * Récupère toutes les positions des véhicules depuis l'API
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
            
            // Corps JSON avec les nouvelles données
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
}