package fr.cpe.sdmis.sim.auth;

/**
 * Simple test class to validate Keycloak token acquisition
 * Run this to test authentication before starting the full simulator
 */
public class KeycloakTokenTest {

    public static void main(String[] args) {
        System.out.println("========================================");
        System.out.println("  Keycloak Token Test");
        System.out.println("========================================");
        System.out.println();

        try {
            // Create token provider from environment
            System.out.println("📋 Reading configuration from environment...");
            KeycloakTokenProvider provider = KeycloakTokenProvider.fromEnvironment();
            System.out.println();

            // Try to get a token
            System.out.println("🔐 Attempting to obtain access token...");
            String token = provider.getAccessToken();
            System.out.println();

            // Display token info (first and last 20 chars)
            String tokenPreview = token.substring(0, Math.min(20, token.length())) +
                    "..." +
                    token.substring(Math.max(0, token.length() - 20));
            System.out.println("✅ SUCCESS!");
            System.out.println("   Token preview: " + tokenPreview);
            System.out.println("   Token length: " + token.length() + " characters");
            System.out.println();
            System.out.println("========================================");
            System.out.println("✅ Authentication test PASSED");
            System.out.println("========================================");

        } catch (Exception e) {
            System.err.println();
            System.err.println("========================================");
            System.err.println("❌ Authentication test FAILED");
            System.err.println("========================================");
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }
    }
}
