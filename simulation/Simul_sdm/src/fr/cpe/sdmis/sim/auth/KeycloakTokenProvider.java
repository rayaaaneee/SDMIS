package fr.cpe.sdmis.sim.auth;

import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

/**
 * Provider for Keycloak OAuth2 tokens with automatic refresh.
 * Thread-safe implementation that supports both client_credentials and password
 * grants.
 */
public class KeycloakTokenProvider {

    private final String keycloakBaseUrl;
    private final String realm;
    private final String clientId;
    private final String clientSecret;
    private final String username;
    private final String password;

    private String accessToken;
    private long tokenExpiresAt; // Timestamp in milliseconds
    private final Object lock = new Object();

    /**
     * Constructor for client_credentials grant
     */
    public KeycloakTokenProvider(String keycloakBaseUrl, String realm, String clientId, String clientSecret) {
        this.keycloakBaseUrl = keycloakBaseUrl;
        this.realm = realm;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.username = null;
        this.password = null;
    }

    /**
     * Constructor for password grant
     */
    public KeycloakTokenProvider(String keycloakBaseUrl, String realm, String clientId,
            String username, String password) {
        this.keycloakBaseUrl = keycloakBaseUrl;
        this.realm = realm;
        this.clientId = clientId;
        this.clientSecret = null;
        this.username = username;
        this.password = password;
    }

    /**
     * Factory method that reads config from environment variables or system
     * properties
     */
    public static KeycloakTokenProvider fromEnvironment() {
        String baseUrl = getEnvOrProperty("KEYCLOAK_BASE_URL", "http://localhost:8080");
        String realm = getEnvOrProperty("KEYCLOAK_REALM", "sdmis-realm");
        String clientId = getEnvOrProperty("KEYCLOAK_CLIENT_ID", "simulator-client");
        String clientSecret = getEnvOrProperty("KEYCLOAK_CLIENT_SECRET", null);
        String username = getEnvOrProperty("KEYCLOAK_USERNAME", null);
        String password = getEnvOrProperty("KEYCLOAK_PASSWORD", null);

        // Normalize baseUrl: ensure it ends with /auth for production
        baseUrl = normalizeKeycloakBaseUrl(baseUrl);

        if (clientSecret != null && !clientSecret.isEmpty()) {
            System.out.println("🔐 Using client_credentials grant");
            return new KeycloakTokenProvider(baseUrl, realm, clientId, clientSecret);
        } else if (username != null && password != null) {
            System.out.println("🔐 Using password grant for user: " + username);
            return new KeycloakTokenProvider(baseUrl, realm, clientId, username, password);
        } else {
            throw new IllegalStateException(
                    "Either KEYCLOAK_CLIENT_SECRET or (KEYCLOAK_USERNAME + KEYCLOAK_PASSWORD) must be set");
        }
    }

    /**
     * Normalize Keycloak base URL to ensure /auth is present
     * Examples:
     * - https://sdmis-cpe.duckdns.org -> https://sdmis-cpe.duckdns.org/auth
     * - https://sdmis-cpe.duckdns.org/auth -> https://sdmis-cpe.duckdns.org/auth
     * - http://localhost:8080 -> http://localhost:8080/auth (if Keycloak
     * standalone)
     * - http://localhost:8080/auth -> http://localhost:8080/auth
     */
    private static String normalizeKeycloakBaseUrl(String baseUrl) {
        if (baseUrl == null || baseUrl.isEmpty()) {
            throw new IllegalArgumentException("KEYCLOAK_BASE_URL cannot be null or empty");
        }

        // Remove trailing slash
        baseUrl = baseUrl.replaceAll("/+$", "");

        // If URL already ends with /auth, keep it as-is
        if (baseUrl.endsWith("/auth")) {
            System.out.println("✅ Keycloak URL already contains /auth: " + baseUrl);
            return baseUrl;
        }

        // For localhost without /auth, add it (standard Keycloak setup)
        if (baseUrl.contains("localhost") || baseUrl.contains("127.0.0.1")) {
            baseUrl = baseUrl + "/auth";
            System.out.println("✅ Added /auth to localhost URL: " + baseUrl);
            return baseUrl;
        }

        // For production URLs (duckdns.org, etc.), REQUIRE /auth
        if (!baseUrl.contains("/auth")) {
            baseUrl = baseUrl + "/auth";
            System.out.println("⚠️  Added /auth to production URL: " + baseUrl);
            System.out.println("    Make sure Keycloak is accessible at this path!");
        }

        return baseUrl;
    }

    private static String getEnvOrProperty(String key, String defaultValue) {
        String value = System.getenv(key);
        if (value == null || value.isEmpty()) {
            value = System.getProperty(key, defaultValue);
        }
        return value;
    }

    /**
     * Get a valid access token, refreshing if necessary.
     * Thread-safe operation.
     */
    public String getAccessToken() throws IOException {
        synchronized (lock) {
            long now = System.currentTimeMillis();
            // Refresh token if it expires in less than 30 seconds
            if (accessToken == null || tokenExpiresAt - now < 30000) {
                refreshToken();
            }
            return accessToken;
        }
    }

    /**
     * Force refresh the access token
     */
    private void refreshToken() throws IOException {
        String tokenEndpoint = String.format(
                "%s/realms/%s/protocol/openid-connect/token",
                keycloakBaseUrl, realm);

        System.out.println("🔑 [Keycloak] Requesting token...");
        System.out.println("   Method: POST");
        System.out.println("   URL: " + tokenEndpoint);
        System.out.println("   Realm: " + realm);
        System.out.println("   Client ID: " + clientId);
        System.out.println("   Grant Type: " + (clientSecret != null ? "client_credentials" : "password"));
        if (username != null) {
            System.out.println("   Username: " + username);
        }

        URL url = new URL(tokenEndpoint);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();

        try {
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
            conn.setDoOutput(true);
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(10000);

            // Build form data based on grant type
            String formData;
            if (clientSecret != null) {
                // client_credentials grant
                formData = String.format(
                        "grant_type=client_credentials&client_id=%s&client_secret=%s",
                        URLEncoder.encode(clientId, "UTF-8"),
                        URLEncoder.encode(clientSecret, "UTF-8"));
                System.out.println(
                        "   Payload: grant_type=client_credentials&client_id=" + clientId + "&client_secret=[HIDDEN]");
            } else {
                // password grant
                formData = String.format(
                        "grant_type=password&client_id=%s&username=%s&password=%s",
                        URLEncoder.encode(clientId, "UTF-8"),
                        URLEncoder.encode(username, "UTF-8"),
                        URLEncoder.encode(password, "UTF-8"));
                System.out.println("   Payload: grant_type=password&client_id=" + clientId + "&username=" + username
                        + "&password=[HIDDEN]");
            }

            // Send request
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = formData.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }

            int responseCode = conn.getResponseCode();
            System.out.println("   Response Code: " + responseCode);

            if (responseCode == 200) {
                // Parse JSON response
                String response = readResponse(conn);
                JsonObject json = JsonParser.parseString(response).getAsJsonObject();

                accessToken = json.get("access_token").getAsString();
                int expiresIn = json.get("expires_in").getAsInt();
                tokenExpiresAt = System.currentTimeMillis() + (expiresIn * 1000L);

                System.out.println("✅ Keycloak token obtained successfully (expires in " + expiresIn + "s)");
            } else {
                String errorResponse = readErrorResponse(conn);
                System.err.println("❌ Failed to obtain token");
                System.err.println("   Status: " + responseCode);
                System.err.println("   Response: " + errorResponse);
                throw new IOException(
                        "Failed to obtain Keycloak token. HTTP " + responseCode + ": " + errorResponse);
            }
        } finally {
            conn.disconnect();
        }
    }

    private String readResponse(HttpURLConnection conn) throws IOException {
        try (Scanner scanner = new Scanner(conn.getInputStream(), StandardCharsets.UTF_8.name())) {
            scanner.useDelimiter("\\A");
            return scanner.hasNext() ? scanner.next() : "";
        }
    }

    private String readErrorResponse(HttpURLConnection conn) {
        try (Scanner scanner = new Scanner(conn.getErrorStream(), StandardCharsets.UTF_8.name())) {
            scanner.useDelimiter("\\A");
            return scanner.hasNext() ? scanner.next() : "";
        } catch (Exception e) {
            return "Unable to read error response";
        }
    }
}