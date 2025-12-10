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
        super("SDMIS - Simulateur de camions");

        // positions de départ en (x, y)
        vehicles.add(new Vehicle("TRUCK-1", new GeoPoint(1.0, 1.0)));
        vehicles.add(new Vehicle("TRUCK-2", new GeoPoint(2.0, 2.0)));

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
    }

    private void onUpdateRequested() {
        Vehicle v = controlPanel.getSelectedVehicle();
        if (v == null) return;

        try {
            double x = Double.parseDouble(controlPanel.getXText());
            double y = Double.parseDouble(controlPanel.getYText());
            v.setPosition(x, y);
            mapPanel.repaint();
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this,
                    "Coordonnées X/Y invalides",
                    "Erreur",
                    JOptionPane.ERROR_MESSAGE);
        }
    }
}
