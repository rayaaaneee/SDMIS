package fr.cpe.sdmis.sim.api;

import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Scanner;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import fr.cpe.sdmis.sim.auth.KeycloakTokenProvider;
import fr.cpe.sdmis.sim.model.FireStation;
import fr.cpe.sdmis.sim.model.GeoPoint;

/**
 * Client pour communiquer avec l'API SDMIS avec authentification Keycloak
 * Adapté pour l'API Kotlin/Spring Boot existante
 * 
 * Features:
 * - Thread-safe token management via KeycloakTokenProvider
 * - Comprehensive request/response logging with Authorization header
 * verification
 * - JWT claims inspection for debugging authentication issues
 * - Proper header management (set before request)
 */
public class ApiClient {
    private static final String API_BASE_URL = getEnvOrProperty("API_BASE_URL", "http://localhost:8081/api");
    private static KeycloakTokenProvider tokenProvider;
    private static boolean jwtClaimsLogged = false;
    private static String lastToken = null;

    /**
     * Initialize the API client with Keycloak authentication
     * Must be called before any API calls
     */
    public static void initialize() {
        try {
            tokenProvider = KeycloakTokenProvider.fromEnvironment();
            System.out.println("✅ ApiClient initialized with Keycloak authentication");
            System.out.println("🌐 API Base URL: " + API_BASE_URL);
        } catch (Exception e) {
            System.err.println("❌ Failed to initialize ApiClient: " + e.getMessage());
            throw new RuntimeException("ApiClient initialization failed", e);
        }
    }

    private static String getEnvOrProperty(String key, String defaultValue) {
        String value = System.getenv(key);
        if (value == null || value.isEmpty()) {
            value = System.getProperty(key, defaultValue);
        }
        return value;
    }

    /**
     * Perform GET request WITHOUT authentication (for simulator endpoints)
     */
    private static String getWithoutAuth(String endpoint) throws IOException {
        String fullUrl = API_BASE_URL + endpoint;
        URL url = new URL(fullUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("Content-Type", "application/json");

            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                return readResponse(conn);
            } else {
                String error = readErrorResponse(conn);
                String errorMsg = "GET " + fullUrl + " failed with HTTP " + responseCode;
                if (error != null && !error.isEmpty()) {
                    errorMsg += ": " + error;
                }
                throw new IOException(errorMsg);
            }
        } finally {
            conn.disconnect();
        }
    }

    /**
     * Perform POST request WITHOUT authentication (for simulator endpoints)
     */
    private static String postWithoutAuth(String endpoint, String jsonBody) throws IOException {
        String fullUrl = API_BASE_URL + endpoint;
        URL url = new URL(fullUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);

            // Send body
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }

            int responseCode = conn.getResponseCode();
            if (responseCode == 200 || responseCode == 201) {
                return readResponse(conn);
            } else {
                String error = readErrorResponse(conn);
                String errorMsg = "POST " + fullUrl + " failed with HTTP " + responseCode;
                if (error != null && !error.isEmpty()) {
                    errorMsg += ": " + error;
                }
                throw new IOException(errorMsg);
            }
        } finally {
            conn.disconnect();
        }
    }

    /**
     * Perform authenticated GET request with full logging
     */
    private static String get(String endpoint) throws IOException {
        String fullUrl = API_BASE_URL + endpoint;
        URL url = new URL(fullUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("GET");
            String token = getAndLogToken();
            conn.setRequestProperty("Authorization", "Bearer " + token);
            conn.setRequestProperty("Accept", "application/json");

            // Log request details AFTER setting headers
            logRequest("GET", fullUrl, null, token);

            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                return readResponse(conn);
            } else {
                String error = readErrorResponse(conn);
                String errorMsg = "GET " + fullUrl + " failed with HTTP " + responseCode;
                if (error != null && !error.isEmpty()) {
                    errorMsg += ": " + error;
                }
                throw new IOException(errorMsg);
            }
        } finally {
            conn.disconnect();
        }
    }

    /**
     * Perform authenticated POST request with full logging
     */
    private static String post(String endpoint, String jsonBody) throws IOException {
        String fullUrl = API_BASE_URL + endpoint;
        URL url = new URL(fullUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("POST");
            String token = getAndLogToken();
            conn.setRequestProperty("Authorization", "Bearer " + token);
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);

            // Log request details AFTER setting headers
            logRequest("POST", fullUrl, jsonBody, token);

            // Send body
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }

            int responseCode = conn.getResponseCode();
            if (responseCode == 200 || responseCode == 201) {
                return readResponse(conn);
            } else {
                String error = readErrorResponse(conn);
                String errorMsg = "POST " + fullUrl + " failed with HTTP " + responseCode;
                if (error != null && !error.isEmpty()) {
                    errorMsg += ": " + error;
                }
                throw new IOException(errorMsg);
            }
        } finally {
            conn.disconnect();
        }
    }

    /**
     * Perform authenticated PUT request with full logging
     */
    private static String put(String endpoint, String jsonBody) throws IOException {
        String fullUrl = API_BASE_URL + endpoint;
        URL url = new URL(fullUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("PUT");
            String token = getAndLogToken();
            conn.setRequestProperty("Authorization", "Bearer " + token);
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);

            // Log request details AFTER setting headers
            logRequest("PUT", fullUrl, jsonBody, token);

            // Send body
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }

            int responseCode = conn.getResponseCode();
            if (responseCode == 200 || responseCode == 204) {
                return readResponse(conn);
            } else {
                String error = readErrorResponse(conn);
                String errorMsg = "PUT " + fullUrl + " failed with HTTP " + responseCode;
                if (error != null && !error.isEmpty()) {
                    errorMsg += ": " + error;
                }
                throw new IOException(errorMsg);
            }
        } finally {
            conn.disconnect();
        }
    }

    /**
     * Perform authenticated DELETE request with full logging
     */
    private static boolean delete(String endpoint) throws IOException {
        String fullUrl = API_BASE_URL + endpoint;
        URL url = new URL(fullUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("DELETE");
            String token = getAndLogToken();
            conn.setRequestProperty("Authorization", "Bearer " + token);
            conn.setRequestProperty("Accept", "application/json");

            // Log request details AFTER setting headers
            logRequest("DELETE", fullUrl, null, token);

            int responseCode = conn.getResponseCode();
            boolean ok = responseCode == 200 || responseCode == 204;

            if (!ok) {
                String err = readErrorResponse(conn);
                System.err.println("❌ DELETE " + fullUrl + " failed - status " + responseCode);
                if (err != null && !err.isEmpty()) {
                    System.err.println("   Response: " + err);
                }
            }

            return ok;
        } finally {
            conn.disconnect();
        }
    }

    /**
     * Get token and log JWT claims once
     */
    private static String getAndLogToken() throws IOException {
        if (tokenProvider == null) {
            throw new IllegalStateException("ApiClient not initialized. Call initialize() first.");
        }

        String token = tokenProvider.getAccessToken();
        if (token == null || token.isEmpty()) {
            throw new IOException("Failed to obtain Keycloak access token");
        }

        // Log JWT claims only once when we first get a token
        if (!jwtClaimsLogged || !token.equals(lastToken)) {
            logJwtClaims(token);
            jwtClaimsLogged = true;
            lastToken = token;
        }

        return token;
    }

    /**
     * Log detailed request information for debugging
     */
    private static void logRequest(String method, String url, String body, String token) {
        StringBuilder log = new StringBuilder();
        log.append("\n🔍 [REQUEST] ").append(method).append(" ").append(url);

        // Check if we have a token
        boolean hasAuth = token != null && !token.isEmpty();
        log.append("\n   Authorization: ").append(hasAuth ? "✅ Present (Bearer token)" : "❌ MISSING");

        // Log important headers
        log.append("\n   Accept: application/json");

        if (body != null && !body.isEmpty()) {
            log.append("\n   Content-Type: application/json");
            log.append("\n   Body: ").append(body.length() > 100 ? body.substring(0, 100) + "..." : body);
        }

        System.out.println(log.toString());
    }

    /**
     * Decode and log JWT claims for authentication debugging
     * Shows if the token contains expected claims/roles
     */
    private static void logJwtClaims(String token) {
        try {
            // JWT format: header.payload.signature
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                System.out.println("⚠️  Invalid JWT format (expected 3 parts)");
                return;
            }

            // Decode payload (second part)
            String payload = new String(Base64.getDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            JsonObject claims = JsonParser.parseString(payload).getAsJsonObject();

            System.out.println("\n🔐 [JWT CLAIMS]");
            System.out.println("   sub: " + (claims.has("sub") ? claims.get("sub").getAsString() : "N/A"));
            System.out.println("   client_id: " + (claims.has("clientId") ? claims.get("clientId").getAsString()
                    : claims.has("client_id") ? claims.get("client_id").getAsString() : "N/A"));

            // Check for roles (different claim names: realm_access, resource_access, roles)
            if (claims.has("realm_access")) {
                JsonObject realmAccess = claims.getAsJsonObject("realm_access");
                if (realmAccess.has("roles")) {
                    System.out.println("   realm_access.roles: " + realmAccess.get("roles").getAsJsonArray());
                }
            }

            if (claims.has("resource_access")) {
                System.out.println("   resource_access: " + claims.get("resource_access").getAsJsonObject().keySet());
            }

            if (claims.has("roles")) {
                System.out.println("   roles: " + claims.get("roles").getAsJsonArray());
            }

            // Log expiration
            if (claims.has("exp")) {
                long expiresAt = claims.get("exp").getAsLong() * 1000L;
                long now = System.currentTimeMillis();
                long secondsLeft = (expiresAt - now) / 1000;
                System.out.println("   expires in: " + secondsLeft + "s");
            }
        } catch (Exception e) {
            System.err.println("⚠️  Could not decode JWT claims: " + e.getMessage());
        }
    }

    private static String readResponse(HttpURLConnection conn) throws IOException {
        try (Scanner scanner = new Scanner(conn.getInputStream(), StandardCharsets.UTF_8.name())) {
            scanner.useDelimiter("\\A");
            return scanner.hasNext() ? scanner.next() : "";
        }
    }

    private static String readErrorResponse(HttpURLConnection conn) {
        try (Scanner scanner = new Scanner(conn.getErrorStream(), StandardCharsets.UTF_8.name())) {
            scanner.useDelimiter("\\A");
            return scanner.hasNext() ? scanner.next() : "";
        } catch (Exception e) {
            return null;
        }
    }

    // ========== PUBLIC API METHODS ==========

    /**
     * Envoie une nouvelle position de véhicule à l'API (format simplifié)
     */
    public static void updateVehiclePosition(int vehiculeId, double latitude, double longitude) {
        try {
            String jsonBody = String.format(java.util.Locale.US,
                    "{\"lat\": %.6f, \"lon\": %.6f}",
                    latitude, longitude);

            post("/java-simul/vehicles/" + vehiculeId + "/position", jsonBody);
            System.out.println("✅ Position mise à jour pour véhicule " + vehiculeId +
                    " : (" + longitude + ", " + latitude + ")");
        } catch (IOException e) {
            System.err.println("❌ Erreur mise à jour position : " + e.getMessage());
        }
    }

    /**
     * Crée un nouvel incident dans la base de données
     */
    public static int createIncident(String type, double latitude, double longitude, int gravite) {
        try {
            int typeIncidentId = mapTypeToId(type);
            String jsonBody = String.format(java.util.Locale.US,
                    "{\"type_incident_id\": %d, \"latitude\": %.6f, \"longitude\": %.6f, \"gravite\": %d, \"description\": \"%s\"}",
                    typeIncidentId, latitude, longitude, gravite, type);

            String response = post("/java-simul/incidents", jsonBody);
            System.out.println("✅ Incident créé : " + type + " à (" + longitude + ", " + latitude + ")");

            // Parse ID from response
            if (response.contains("\"id\":")) {
                String idStr = response.split("\"id\":")[1].split(",")[0].trim();
                return Integer.parseInt(idStr);
            }
            return 1;
        } catch (IOException e) {
            System.err.println("❌ Erreur création incident : " + e.getMessage());
            return -1;
        }
    }

    /**
     * Met à jour un incident existant (statut, gravité et coordonnées)
     */
    public static boolean updateIncident(int incidentId, int gravite, String statut, double latitude,
            double longitude) {
        try {
            String jsonBody = String.format(java.util.Locale.US,
                    "{\"severity\": %d, \"status\": \"%s\", \"latitude\": %.6f, \"longitude\": %.6f}",
                    gravite, statut, latitude, longitude);

            // Utilise l'API principale pour garantir la mise à jour en base et le broadcast
            // WebSocket
            put("/incidents/" + incidentId, jsonBody);
            System.out.println("✅ Incident " + incidentId + " mis à jour : gravité=" + gravite + ", statut=" + statut
                    + " position=(lat=" + latitude + ", lon=" + longitude + ")");
            return true;
        } catch (IOException e) {
            System.err.println("❌ Erreur mise à jour incident : " + e.getMessage());
            return false;
        }
    }

    /**
     * Supprime un incident
     */
    public static boolean deleteIncident(int incidentId) {
        try {
            // Use main IncidentController delete route
            boolean success = delete("/incidents/" + incidentId);
            if (success) {
                System.out.println("✅ Incident " + incidentId + " supprimé");
            } else {
                System.err.println("❌ Échec suppression incident " + incidentId);
            }
            return success;
        } catch (IOException e) {
            System.err.println("❌ Erreur suppression incident : " + e.getMessage());
            return false;
        }
    }

    /**
     * Récupère les casernes depuis l'API et retourne une liste de
     * stations avec coordonnées.
     */
    public static List<FireStation> getFireStations() {
        List<FireStation> stations = new ArrayList<>();
        try {
            // Utiliser l'endpoint infrastructure (format complet)
            String json = getAllCasernes();
            if (json == null || json.isEmpty()) {
                System.err.println("⚠️ Aucune caserne renvoyée par l'API");
                return stations;
            }

            JsonArray array = JsonParser.parseString(json).getAsJsonArray();
            for (int i = 0; i < array.size(); i++) {
                JsonObject obj = array.get(i).getAsJsonObject();

                // Format complet de l'API infrastructure
                // Support both infrastructure format (id/latitude/longitude) and simulator
                // format (barracksId/lat/lon)
                int id = obj.has("id") && !obj.get("id").isJsonNull() ? obj.get("id").getAsInt()
                        : obj.has("barracksId") && !obj.get("barracksId").isJsonNull()
                                ? obj.get("barracksId").getAsInt()
                                : 0;
                String nom = obj.has("nom") && !obj.get("nom").isJsonNull() ? obj.get("nom").getAsString()
                        : "Caserne";
                double latitude = obj.has("latitude") && !obj.get("latitude").isJsonNull()
                        ? obj.get("latitude").getAsDouble()
                        : obj.has("lat") && !obj.get("lat").isJsonNull()
                                ? obj.get("lat").getAsDouble()
                                : 0.0;
                double longitude = obj.has("longitude") && !obj.get("longitude").isJsonNull()
                        ? obj.get("longitude").getAsDouble()
                        : obj.has("lon") && !obj.get("lon").isJsonNull()
                                ? obj.get("lon").getAsDouble()
                                : 0.0;
                int capacite = obj.has("capaciteParking") && !obj.get("capaciteParking").isJsonNull()
                        ? obj.get("capaciteParking").getAsInt()
                        : obj.has("capacite") && !obj.get("capacite").isJsonNull()
                                ? obj.get("capacite").getAsInt()
                                : 0;

                if (latitude != 0.0 || longitude != 0.0) {
                    stations.add(new FireStation(id, nom, latitude, longitude, capacite));
                }
            }
            System.out.println("✅ Casernes chargées depuis la BDD: " + stations.size());
        } catch (Exception e) {
            System.err.println("❌ Erreur récupération casernes depuis BDD: " + e.getMessage());
            e.printStackTrace();
        }
        return stations;
    }

    /**
     * Récupère les dernières positions des véhicules
     */
    public static String getLatestVehiclePositions() {
        try {
            return get("/java-simul/vehicles");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération positions : " + e.getMessage());
            return null;
        }
    }

    /**
     * Récupère tous les véhicules disponibles
     */
    public static String getAvailableVehicles() {
        try {
            return get("/java-simul/vehicles");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération véhicules : " + e.getMessage());
            return null;
        }
    }

    /**
     * Récupère tous les véhicules (alias pour compatibilité)
     */
    public static String getAllVehicles() {
        try {
            return get("/java-simul/vehicles");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération véhicules : " + e.getMessage());
            return null;
        }
    }

    /**
     * Récupère tous les véhicules avec positions (alias pour compatibilité)
     */
    public static String getAllVehiclesOld() {
        try {
            return get("/java-simul/vehicles");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération véhicules : " + e.getMessage());
            return null;
        }
    }

    /**
     * Récupère toutes les casernes
     */
    public static String getAllCasernes() {
        try {
            // Use simulator-friendly casernes endpoint
            return get("/java-simul/casernes");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération casernes : " + e.getMessage());
            return null;
        }
    }

    /**
     * Récupère tous les incidents
     */
    public static String getAllIncidents() {
        try {
            return get("/java-simul/incidents");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération incidents : " + e.getMessage());
            return null;
        }
    }

    /**
     * Récupère toutes les positions des véhicules
     */
    public static String getAllVehiclePositions() {
        try {
            return get("/java-simul/vehicles");
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération positions : " + e.getMessage());
            return null;
        }
    }

    /**
     * Mappe un type d'incident textuel vers l'ID correspondant dans la BDD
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
                return 1;
        }
    }

    /**
     * Récupère la route calculée pour un véhicule depuis l'API
     * La route contient les waypoints à suivre pour atteindre l'incident
     */
    public static fr.cpe.sdmis.sim.model.Route getVehicleRoute(int vehicleId) {
        try {
            String json = get("/vehicles/" + vehicleId + "/route");
            if (json == null || json.isEmpty()) {
                return null;
            }
            
            JsonObject obj = JsonParser.parseString(json).getAsJsonObject();
            
            int incidentId = obj.get("incidentId").getAsInt();
            int distanceMeters = obj.get("distanceMeters").getAsInt();
            int durationSeconds = obj.get("durationSeconds").getAsInt();
            
            // Extraire les waypoints
            List<GeoPoint> waypoints = new ArrayList<>();
            JsonArray waypointsArray = obj.getAsJsonArray("waypoints");
            for (int i = 0; i < waypointsArray.size(); i++) {
                JsonObject wp = waypointsArray.get(i).getAsJsonObject();
                double lat = wp.get("lat").getAsDouble();
                double lng = wp.get("lng").getAsDouble();
                // GeoPoint utilise (longitude, latitude)
                waypoints.add(new GeoPoint(lng, lat));
            }
            
            System.out.println("✅ Route récupérée pour véhicule " + vehicleId + ": " 
                + waypoints.size() + " points, " 
                + String.format("%.2f", distanceMeters / 1000.0) + " km");
            
            return new fr.cpe.sdmis.sim.model.Route(vehicleId, incidentId, waypoints, distanceMeters, durationSeconds);
        } catch (IOException e) {
            System.err.println("❌ Erreur récupération route: " + e.getMessage());
            return null;
        }
    }
}
