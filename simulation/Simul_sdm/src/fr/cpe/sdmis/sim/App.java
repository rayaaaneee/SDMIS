package fr.cpe.sdmis.sim;

import fr.cpe.sdmis.sim.api.ApiClient;
import fr.cpe.sdmis.sim.gui.ModernSimulatorFrame;

import javax.swing.*;

public class App {
    public static void main(String[] args) {
        // Initialize API client with Keycloak authentication
        try {
            ApiClient.initialize();
        } catch (Exception e) {
            System.err.println("⚠️  Warning: Could not initialize Keycloak authentication");
            System.err.println("    Make sure KEYCLOAK_USERNAME and KEYCLOAK_PASSWORD are set");
            System.err.println("    Or set KEYCLOAK_CLIENT_SECRET for client credentials flow");
        }

        SwingUtilities.invokeLater(() -> {
            ModernSimulatorFrame frame = new ModernSimulatorFrame();
            frame.setVisible(true);
        });
    }
}

// Test Version 1