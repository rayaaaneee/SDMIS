package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;

import javax.swing.*;
import java.awt.*;
import java.util.List;

public class ControlPanel extends JPanel {

    private final JComboBox<Vehicle> vehicleCombo;
    private final JTextField xField;
    private final JTextField yField;
    private final JButton updateButton;

    public ControlPanel(List<Vehicle> vehicles,
                        Runnable onUpdateRequested,
                        MapPanel mapPanel) {

        setLayout(new GridBagLayout());
        var gbc = new GridBagConstraints();
        gbc.insets = new Insets(4, 4, 4, 4);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        vehicleCombo = new JComboBox<>(vehicles.toArray(new Vehicle[0]));
        xField = new JTextField(12);
        yField = new JTextField(12);
        updateButton = new JButton("Mettre à jour position");

        // ligne 0 : véhicule
        gbc.gridx = 0; gbc.gridy = 0;
        add(new JLabel("Véhicule:"), gbc);
        gbc.gridx = 1;
        add(vehicleCombo, gbc);

        // ligne 1 : Longitude
        gbc.gridx = 0; gbc.gridy = 1;
        add(new JLabel("Longitude:"), gbc);
        gbc.gridx = 1;
        add(xField, gbc);

        // ligne 2 : Latitude
        gbc.gridx = 0; gbc.gridy = 2;
        add(new JLabel("Latitude:"), gbc);
        gbc.gridx = 1;
        add(yField, gbc);

        // ligne 3 : bouton update
        gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 2;
        add(updateButton, gbc);

        updateButton.addActionListener(e -> onUpdateRequested.run());

        // mettre à jour les champs quand on change de véhicule
        vehicleCombo.addActionListener(e -> setFieldsFromVehicle(getSelectedVehicle()));

        // ----- Panneau Zoom / Pan -----
        JPanel zoomPanPanel = new JPanel(new GridBagLayout());
        GridBagConstraints zc = new GridBagConstraints();
        zc.insets = new Insets(2, 2, 2, 2);

        JButton upBtn = new JButton("↑");
        JButton downBtn = new JButton("↓");
        JButton leftBtn = new JButton("←");
        JButton rightBtn = new JButton("→");
        JButton zoomInBtn = new JButton("+");
        JButton zoomOutBtn = new JButton("-");
        JButton centerBtn = new JButton("Centrer");

        // grille 3x3
        zc.gridx = 1; zc.gridy = 0;
        zoomPanPanel.add(upBtn, zc);

        zc.gridx = 0; zc.gridy = 1;
        zoomPanPanel.add(leftBtn, zc);

        zc.gridx = 1; zc.gridy = 1;
        zoomPanPanel.add(centerBtn, zc);

        zc.gridx = 2; zc.gridy = 1;
        zoomPanPanel.add(rightBtn, zc);

        zc.gridx = 1; zc.gridy = 2;
        zoomPanPanel.add(downBtn, zc);

        // zoom
        zc.gridx = 0; zc.gridy = 3;
        zoomPanPanel.add(zoomOutBtn, zc);
        zc.gridx = 2;
        zoomPanPanel.add(zoomInBtn, zc);

        // on place le panel sous le bouton "Mettre à jour"
        gbc.gridx = 0; gbc.gridy = 4; gbc.gridwidth = 2;
        add(zoomPanPanel, gbc);

        // actions des boutons
        double panStep = 0.001; // déplacement fin en degrés géographiques
        upBtn.addActionListener(e -> mapPanel.pan(0, +panStep));
        downBtn.addActionListener(e -> mapPanel.pan(0, -panStep));
        leftBtn.addActionListener(e -> mapPanel.pan(-panStep, 0));
        rightBtn.addActionListener(e -> mapPanel.pan(+panStep, 0));

        zoomInBtn.addActionListener(e -> mapPanel.zoom(1.2));  // zoom avant
        zoomOutBtn.addActionListener(e -> mapPanel.zoom(1.0 / 1.2)); // zoom arrière
        centerBtn.addActionListener(e -> mapPanel.centerOnVehicles()); // centrer sur véhicules
    }

    public Vehicle getSelectedVehicle() {
        return (Vehicle) vehicleCombo.getSelectedItem();
    }

    public String getXText() { return xField.getText(); }
    public String getYText() { return yField.getText(); }
    
    public String getLongitudeText() { return xField.getText(); }
    public String getLatitudeText() { return yField.getText(); }

    public void setFieldsFromVehicle(Vehicle v) {
        if (v == null) return;
        xField.setText(String.format("%.6f", v.getPosition().getLongitude()));
        yField.setText(String.format("%.6f", v.getPosition().getLatitude()));
    }
}
