package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Vehicle;

import javax.swing.*;
import java.awt.*;
import java.util.ArrayList;
import java.util.List;

public class SimulatorFrame extends JFrame {

    private final List<Vehicle> vehicles = new ArrayList<>();
    private final MapPanel mapPanel;
    private final ControlPanel controlPanel;

    public SimulatorFrame() {
        super("SDMIS - Simulateur de camions (Longitude/Latitude)");

        // positions de départ réalistes (longitude, latitude) avec IDs de base de données
        // Coordonnées autour de Lyon, France - écartées pour être plus visibles
        vehicles.add(new Vehicle("TRUCK-1", 1, new GeoPoint(4.830, 45.760)));
        vehicles.add(new Vehicle("TRUCK-2", 2, new GeoPoint(4.840, 45.770)));

        mapPanel = new MapPanel(vehicles);
        controlPanel = new ControlPanel(vehicles, this::onUpdateRequested, mapPanel);

        // pré-remplir les champs avec le premier véhicule
        controlPanel.setFieldsFromVehicle(vehicles.get(0));

        setLayout(new BorderLayout());
        add(mapPanel, BorderLayout.CENTER);
        add(controlPanel, BorderLayout.EAST);

        setSize(900, 600);
        setLocationRelativeTo(null);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        
        // Centrer la vue sur les véhicules au démarrage
        SwingUtilities.invokeLater(() -> mapPanel.centerOnVehicles());
    }

    private void onUpdateRequested() {
        Vehicle v = controlPanel.getSelectedVehicle();
        if (v == null) return;

        try {
            double longitude = Double.parseDouble(controlPanel.getLongitudeText());
            double latitude = Double.parseDouble(controlPanel.getLatitudeText());
            
            // Validation basique des coordonnées
            if (longitude < -180 || longitude > 180) {
                throw new IllegalArgumentException("Longitude doit être entre -180 et 180");
            }
            if (latitude < -90 || latitude > 90) {
                throw new IllegalArgumentException("Latitude doit être entre -90 et 90");
            }
            
            v.setPosition(longitude, latitude);
            
            // Centrer la vue sur les véhicules après mise à jour
            mapPanel.centerOnVehicles();
            
            // Message de confirmation
            System.out.println("Position mise à jour pour " + v.getId() + 
                             " : " + longitude + "°, " + latitude + "°");
            
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this,
                    "Coordonnées longitude/latitude invalides\n" +
                    "Format attendu : nombre décimal (ex: 4.8357)",
                    "Erreur de format",
                    JOptionPane.ERROR_MESSAGE);
        } catch (IllegalArgumentException ex) {
            JOptionPane.showMessageDialog(this,
                    ex.getMessage(),
                    "Erreur de coordonnées",
                    JOptionPane.ERROR_MESSAGE);
        }
    }
}
