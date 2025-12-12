package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;
import fr.cpe.sdmis.sim.model.GeoPoint;

import javax.swing.*;
import javax.swing.border.TitledBorder;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.util.ArrayList;
import java.util.List;

public class ModernSimulatorFrame extends JFrame {
    
    private final List<Vehicle> vehicles = new ArrayList<>();
    private final VehicleMapPanel mapPanel;
    private final JComboBox<Vehicle> vehicleCombo;
    private final JTextField longitudeField;
    private final JTextField latitudeField;
    private final JLabel statusLabel;
    
    // Champs pour les incidents
    private final JTextField incidentLonField;
    private final JTextField incidentLatField;
    private final JComboBox<Integer> graviteCombo;
    
    // Champs pour la gestion d'incidents existants
    private final JComboBox<String> existingIncidentsCombo;
    private final JComboBox<Integer> newGraviteCombo;
    private final JComboBox<String> actionCombo;
    
    public ModernSimulatorFrame() {
        super("SDMIS - Simulateur de Camions");
        
        // Initialiser les véhicules avec des positions de Lyon
        vehicles.add(new Vehicle("TRUCK-1", 1, new GeoPoint(4.8357, 45.7640)));
        vehicles.add(new Vehicle("TRUCK-2", 2, new GeoPoint(4.8400, 45.7680)));
        
        // Créer les composants
        mapPanel = new VehicleMapPanel(vehicles);
        vehicleCombo = new JComboBox<>(vehicles.toArray(new Vehicle[0]));
        longitudeField = new JTextField("4.8357", 12);
        latitudeField = new JTextField("45.7640", 12);
        statusLabel = new JLabel("Prêt");
        
        // Initialiser les champs incidents
        incidentLonField = new JTextField("4.8357", 12);
        incidentLatField = new JTextField("45.7640", 12);
        graviteCombo = new JComboBox<>(new Integer[]{1, 2, 3, 4, 5});
        
        // Champs pour gestion d'incidents existants
        existingIncidentsCombo = new JComboBox<>();
        newGraviteCombo = new JComboBox<>(new Integer[]{1, 2, 3, 4, 5});
        actionCombo = new JComboBox<>(new String[]{"APPELER_RENFORTS"});
        
        initializeUI();
        setupEventHandlers();
        
        // Configuration de la fenêtre
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1000, 700);
        setLocationRelativeTo(null);
        
        // Ajouter la barre de menu
        setJMenuBar(createMenuBar());
        
        // Ajouter les raccourcis clavier
        setupKeyboardShortcuts();
        
        // Initialiser l'affichage
        updateFieldsFromSelectedVehicle();
        
        // Charger les données depuis la BDD au démarrage
        SwingUtilities.invokeLater(() -> {
            loadDataFromDatabase();
            refreshIncidentsList(null);
        });
    }
    
    private JMenuBar createMenuBar() {
        JMenuBar menuBar = new JMenuBar();
        
        // Menu Vue
        JMenu viewMenu = new JMenu("Vue");
        
        JMenuItem centerAllItem = new JMenuItem("Centrer sur tout");
        centerAllItem.addActionListener(e -> mapPanel.centerOnAllVehicles());
        
        JMenuItem zoomInItem = new JMenuItem("Zoom avant");
        zoomInItem.addActionListener(e -> mapPanel.zoom(1.5));
        
        JMenuItem zoomOutItem = new JMenuItem("Zoom arrière");
        zoomOutItem.addActionListener(e -> mapPanel.zoom(0.67));
        
        JMenuItem resetZoomItem = new JMenuItem("Réinitialiser zoom");
        resetZoomItem.addActionListener(e -> {
            mapPanel.centerOnAllVehicles();
            statusLabel.setText("Vue réinitialisée");
        });
        
        viewMenu.add(centerAllItem);
        viewMenu.addSeparator();
        viewMenu.add(zoomInItem);
        viewMenu.add(zoomOutItem);
        viewMenu.add(resetZoomItem);
        
        // Menu Incidents
        JMenu incidentMenu = new JMenu("Incidents");
        
        JMenuItem clearIncidentsItem = new JMenuItem("Effacer tous les incidents");
        clearIncidentsItem.addActionListener(e -> {
            int result = JOptionPane.showConfirmDialog(this,
                "Êtes-vous sûr de vouloir effacer tous les incidents de la carte ?",
                "Confirmer suppression",
                JOptionPane.YES_NO_OPTION);
            if (result == JOptionPane.YES_OPTION) {
                mapPanel.clearIncidents();
                statusLabel.setText("Incidents effacés de la carte");
            }
        });
        
        JMenuItem refreshIncidentsItem = new JMenuItem("Actualiser incidents");
        refreshIncidentsItem.addActionListener(this::refreshIncidentsList);
        
        incidentMenu.add(refreshIncidentsItem);
        incidentMenu.addSeparator();
        incidentMenu.add(clearIncidentsItem);
        
        // Menu Véhicules
        JMenu vehicleMenu = new JMenu("Véhicules");
        
        JMenuItem centerVehicle1Item = new JMenuItem("Centrer sur TRUCK-1");
        centerVehicle1Item.addActionListener(e -> {
            vehicleCombo.setSelectedIndex(0);
            updateFieldsFromSelectedVehicle();
            mapPanel.centerOnVehicle(vehicles.get(0));
        });
        
        JMenuItem centerVehicle2Item = new JMenuItem("Centrer sur TRUCK-2");
        centerVehicle2Item.addActionListener(e -> {
            vehicleCombo.setSelectedIndex(1);
            updateFieldsFromSelectedVehicle();
            mapPanel.centerOnVehicle(vehicles.get(1));
        });
        
        vehicleMenu.add(centerVehicle1Item);
        vehicleMenu.add(centerVehicle2Item);
        

        
        // Ajouter les menus à la barre
        menuBar.add(viewMenu);
        menuBar.add(incidentMenu);
        menuBar.add(vehicleMenu);
        
        return menuBar;
    }
    
    private void setupKeyboardShortcuts() {
        // Raccourcis pour centrer sur les véhicules
        KeyStroke ctrl1 = KeyStroke.getKeyStroke("ctrl 1");
        KeyStroke ctrl2 = KeyStroke.getKeyStroke("ctrl 2");
        KeyStroke ctrlR = KeyStroke.getKeyStroke("ctrl R");
        KeyStroke ctrl0 = KeyStroke.getKeyStroke("ctrl 0");
        KeyStroke plus = KeyStroke.getKeyStroke("PLUS");
        KeyStroke minus = KeyStroke.getKeyStroke("MINUS");
        
        // Raccourcis pour la navigation
        KeyStroke up = KeyStroke.getKeyStroke("UP");
        KeyStroke down = KeyStroke.getKeyStroke("DOWN");
        KeyStroke left = KeyStroke.getKeyStroke("LEFT");
        KeyStroke right = KeyStroke.getKeyStroke("RIGHT");
        
        JRootPane rootPane = getRootPane();
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(ctrl1, "centerVehicle1");
        rootPane.getActionMap().put("centerVehicle1", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                vehicleCombo.setSelectedIndex(0);
                updateFieldsFromSelectedVehicle();
                mapPanel.centerOnVehicle(vehicles.get(0));
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(ctrl2, "centerVehicle2");
        rootPane.getActionMap().put("centerVehicle2", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                vehicleCombo.setSelectedIndex(1);
                updateFieldsFromSelectedVehicle();
                mapPanel.centerOnVehicle(vehicles.get(1));
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(ctrlR, "refreshIncidents");
        rootPane.getActionMap().put("refreshIncidents", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                refreshIncidentsList(null);
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(ctrl0, "resetView");
        rootPane.getActionMap().put("resetView", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.centerOnAllVehicles();
                statusLabel.setText("Vue réinitialisée");
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(plus, "zoomIn");
        rootPane.getActionMap().put("zoomIn", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.zoom(1.5);
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(minus, "zoomOut");
        rootPane.getActionMap().put("zoomOut", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.zoom(0.67);
            }
        });
        
        // Navigation avec les flèches
        double panStep = 0.002; // Pas de déplacement
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(up, "panUp");
        rootPane.getActionMap().put("panUp", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.pan(0, panStep);
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(down, "panDown");
        rootPane.getActionMap().put("panDown", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.pan(0, -panStep);
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(left, "panLeft");
        rootPane.getActionMap().put("panLeft", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.pan(-panStep, 0);
            }
        });
        
        rootPane.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(right, "panRight");
        rootPane.getActionMap().put("panRight", new AbstractAction() {
            @Override
            public void actionPerformed(ActionEvent e) {
                mapPanel.pan(panStep, 0);
            }
        });
    }
    
    private void loadDataFromDatabase() {
        System.out.println("Chargement des données depuis la base...");
        
        // Charger les dernières positions des véhicules
        loadLastVehiclePositions();
        
        // Charger les incidents existants
        loadExistingIncidents();
        
        statusLabel.setText("Données chargées depuis la base");
        statusLabel.setForeground(new Color(76, 175, 80));
    }
    
    private void loadLastVehiclePositions() {
        String positionsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllVehiclePositions();
        if (positionsJson != null && !positionsJson.equals("[]")) {
            System.out.println("Positions récupérées : " + positionsJson);
            
            // Parsing simple pour récupérer les dernières positions
            // Format attendu : [{"id":1,"vehiculeId":1,"latitude":45.7640,"longitude":4.8357,"timestamp":"..."}]
            try {
                // Pour l'instant, on fait un parsing basique
                // TODO: Améliorer avec une vraie librairie JSON plus tard
                updateVehiclePositionsFromJson(positionsJson);
            } catch (Exception e) {
                System.err.println("Erreur parsing positions : " + e.getMessage());
            }
        } else {
            System.out.println("Aucune position trouvée en base");
        }
    }
    
    private void updateVehiclePositionsFromJson(String json) {
        // Parsing très basique pour récupérer les dernières positions
        // On cherche les dernières positions pour chaque véhicule
        
        if (json.contains("\"vehiculeId\":1")) {
            // Extraire la dernière position du véhicule 1
            String[] parts = json.split("\"vehiculeId\":1");
            if (parts.length > 1) {
                String lastPart = parts[parts.length - 1];
                double[] coords = extractCoordinates(lastPart);
                if (coords != null) {
                    vehicles.get(0).setPosition(coords[0], coords[1]);
                    System.out.println("TRUCK-1 repositionné à : " + coords[0] + ", " + coords[1]);
                }
            }
        }
        
        if (json.contains("\"vehiculeId\":2")) {
            // Extraire la dernière position du véhicule 2
            String[] parts = json.split("\"vehiculeId\":2");
            if (parts.length > 1) {
                String lastPart = parts[parts.length - 1];
                double[] coords = extractCoordinates(lastPart);
                if (coords != null) {
                    vehicles.get(1).setPosition(coords[0], coords[1]);
                    System.out.println("TRUCK-2 repositionné à : " + coords[0] + ", " + coords[1]);
                }
            }
        }
        
        // Mettre à jour l'affichage
        updateFieldsFromSelectedVehicle();
        mapPanel.repaint();
    }
    
    private double[] extractCoordinates(String jsonPart) {
        try {
            // Extraire latitude et longitude du JSON
            String latStr = jsonPart.split("\"latitude\":")[1].split(",")[0].trim();
            String lonStr = jsonPart.split("\"longitude\":")[1].split(",")[0].trim();
            
            double latitude = Double.parseDouble(latStr);
            double longitude = Double.parseDouble(lonStr);
            
            return new double[]{longitude, latitude};
        } catch (Exception e) {
            System.err.println("Erreur extraction coordonnées : " + e.getMessage());
            return null;
        }
    }
    
    private void loadExistingIncidents() {
        String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
        if (incidentsJson != null && !incidentsJson.equals("[]")) {
            System.out.println("Incidents récupérés : " + incidentsJson);
            
            try {
                // Parsing basique des incidents
                loadIncidentsFromJson(incidentsJson);
            } catch (Exception e) {
                System.err.println("Erreur parsing incidents : " + e.getMessage());
            }
        } else {
            System.out.println("Aucun incident trouvé en base");
        }
    }
    
    private void loadIncidentsFromJson(String json) {
        // Parsing basique pour charger les incidents existants
        // Format : [{"id":1,"type":"INCIDENT","latitude":45.7640,"longitude":4.8357,"gravite":3,"statut":"SIGNALE"}]
        
        // Compter le nombre d'incidents
        int incidentCount = json.split("\"id\":").length - 1;
        
        for (int i = 1; i <= incidentCount; i++) {
            if (json.contains("\"id\":" + i)) {
                try {
                    // Extraire les données de l'incident
                    String incidentPart = json.split("\"id\":" + i)[1].split("}")[0];
                    
                    double latitude = Double.parseDouble(incidentPart.split("\"latitude\":")[1].split(",")[0].trim());
                    double longitude = Double.parseDouble(incidentPart.split("\"longitude\":")[1].split(",")[0].trim());
                    int gravite = Integer.parseInt(incidentPart.split("\"gravite\":")[1].split(",")[0].trim());
                    
                    // Créer l'incident sur la carte
                    fr.cpe.sdmis.sim.model.Incident incident = new fr.cpe.sdmis.sim.model.Incident(
                        i, "INCIDENT", new fr.cpe.sdmis.sim.model.GeoPoint(longitude, latitude), 
                        gravite, "SIGNALE"
                    );
                    mapPanel.addIncident(incident);
                    
                    System.out.println("Incident #" + i + " chargé à : " + longitude + ", " + latitude + " (gravité " + gravite + ")");
                    
                } catch (Exception e) {
                    System.err.println("Erreur chargement incident " + i + " : " + e.getMessage());
                }
            }
        }
    }
    
    private void initializeUI() {
        setLayout(new BorderLayout(10, 10));
        
        // Panel principal avec la carte
        add(mapPanel, BorderLayout.CENTER);
        
        // Panel de contrôle à droite
        JPanel controlPanel = createControlPanel();
        add(controlPanel, BorderLayout.EAST);
        
        // Barre de statut en bas
        JPanel statusPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        statusPanel.setBorder(BorderFactory.createLoweredBevelBorder());
        statusPanel.add(new JLabel("Statut: "));
        statusPanel.add(statusLabel);
        add(statusPanel, BorderLayout.SOUTH);
    }
    
    private JPanel createControlPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        panel.setPreferredSize(new Dimension(250, 0));
        
        // Section sélection véhicule
        panel.add(createVehicleSelectionPanel());
        panel.add(Box.createVerticalStrut(15));
        
        // Section coordonnées
        panel.add(createCoordinatesPanel());
        panel.add(Box.createVerticalStrut(15));
        
        // Section actions
        panel.add(createActionsPanel());
        panel.add(Box.createVerticalStrut(15));
        
        // Section incidents
        panel.add(createIncidentPanel());
        panel.add(Box.createVerticalStrut(15));
        
        // Plus de menu navigation - utiliser la souris directement
        
        // Espace flexible
        panel.add(Box.createVerticalGlue());
        
        return panel;
    }
    
    private JPanel createVehicleSelectionPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Véhicule"));
        
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.anchor = GridBagConstraints.WEST;
        
        gbc.gridx = 0; gbc.gridy = 0;
        panel.add(new JLabel("Sélection:"), gbc);
        
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        vehicleCombo.setPreferredSize(new Dimension(150, 25));
        panel.add(vehicleCombo, gbc);
        
        return panel;
    }
    
    private JPanel createCoordinatesPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Coordonnées GPS"));
        
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.anchor = GridBagConstraints.WEST;
        
        // Longitude
        gbc.gridx = 0; gbc.gridy = 0;
        panel.add(new JLabel("Longitude:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(longitudeField, gbc);
        
        // Latitude
        gbc.gridx = 0; gbc.gridy = 1; gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Latitude:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(latitudeField, gbc);
        
        // Info
        gbc.gridx = 0; gbc.gridy = 2; gbc.gridwidth = 2;
        JLabel infoLabel = new JLabel("<html><small>Format: degrés décimaux<br>Ex: 4.8357, 45.7640</small></html>");
        infoLabel.setForeground(Color.GRAY);
        panel.add(infoLabel, gbc);
        
        return panel;
    }
    
    private JPanel createActionsPanel() {
        JPanel panel = new JPanel(new GridLayout(3, 1, 5, 5));
        panel.setBorder(new TitledBorder("Actions"));
        
        JButton updateBtn = new JButton("Mettre à jour position");
        updateBtn.setBackground(new Color(76, 175, 80));
        updateBtn.setForeground(Color.WHITE);
        updateBtn.setFocusPainted(false);
        
        JButton centerBtn = new JButton("Centrer sur véhicules");
        centerBtn.setBackground(new Color(33, 150, 243));
        centerBtn.setForeground(Color.WHITE);
        centerBtn.setFocusPainted(false);
        
        JButton followBtn = new JButton("Suivre véhicule");
        followBtn.setBackground(new Color(156, 39, 176));
        followBtn.setForeground(Color.WHITE);
        followBtn.setFocusPainted(false);
        
        panel.add(updateBtn);
        panel.add(centerBtn);
        panel.add(followBtn);
        
        // Actions
        updateBtn.addActionListener(this::updateVehiclePosition);
        centerBtn.addActionListener(e -> mapPanel.centerOnAllVehicles());
        followBtn.addActionListener(e -> {
            Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
            if (selected != null) {
                mapPanel.centerOnVehicle(selected);
            }
        });
        
        return panel;
    }
    
    private JPanel createIncidentPanel() {
        JPanel mainPanel = new JPanel();
        mainPanel.setLayout(new BoxLayout(mainPanel, BoxLayout.Y_AXIS));
        
        // Panel de création d'incident
        JPanel createPanel = createNewIncidentPanel();
        mainPanel.add(createPanel);
        mainPanel.add(Box.createVerticalStrut(10));
        
        // Panel de gestion d'incidents existants
        JPanel managePanel = createManageIncidentPanel();
        mainPanel.add(managePanel);
        
        return mainPanel;
    }
    
    private JPanel createNewIncidentPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Nouveau Incident"));
        
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(3, 3, 3, 3);
        gbc.anchor = GridBagConstraints.WEST;
        
        // Longitude incident
        gbc.gridx = 0; gbc.gridy = 0;
        panel.add(new JLabel("Longitude:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(incidentLonField, gbc);
        
        // Latitude incident
        gbc.gridx = 0; gbc.gridy = 1; gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Latitude:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(incidentLatField, gbc);
        
        // Gravité
        gbc.gridx = 0; gbc.gridy = 2; gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Gravité:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(graviteCombo, gbc);
        
        // Boutons
        JPanel buttonPanel = new JPanel(new GridLayout(2, 1, 3, 3));
        
        JButton createIncidentBtn = new JButton("Créer Incident");
        createIncidentBtn.setBackground(new Color(244, 67, 54));
        createIncidentBtn.setForeground(Color.WHITE);
        createIncidentBtn.setFocusPainted(false);
        
        JButton findNearestVehicleBtn = new JButton("Véhicule proche");
        findNearestVehicleBtn.setBackground(new Color(255, 152, 0));
        findNearestVehicleBtn.setForeground(Color.WHITE);
        findNearestVehicleBtn.setFocusPainted(false);
        
        buttonPanel.add(findNearestVehicleBtn);
        buttonPanel.add(createIncidentBtn);
        
        gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 2; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(buttonPanel, gbc);
        
        // Actions
        createIncidentBtn.addActionListener(this::createIncident);
        findNearestVehicleBtn.addActionListener(this::findNearestVehicle);
        
        return panel;
    }
    
    private JPanel createManageIncidentPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Gestion Incidents"));
        
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(3, 3, 3, 3);
        gbc.anchor = GridBagConstraints.WEST;
        
        // Sélection incident (seulement les non traités)
        gbc.gridx = 0; gbc.gridy = 0;
        panel.add(new JLabel("Incident actif:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(existingIncidentsCombo, gbc);
        
        // Nouvelle gravité
        gbc.gridx = 0; gbc.gridy = 1; gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Nouvelle gravité:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(newGraviteCombo, gbc);
        
        // Boutons d'action
        JPanel actionButtonPanel = new JPanel(new GridLayout(5, 1, 3, 3));
        
        JButton refreshIncidentsBtn = new JButton("Actualiser");
        refreshIncidentsBtn.setBackground(new Color(96, 125, 139));
        refreshIncidentsBtn.setForeground(Color.WHITE);
        refreshIncidentsBtn.setFocusPainted(false);
        
        JButton updateGravityBtn = new JButton("Modifier Gravité");
        updateGravityBtn.setBackground(new Color(255, 193, 7));
        updateGravityBtn.setForeground(Color.BLACK);
        updateGravityBtn.setFocusPainted(false);
        
        JButton callReinforcementsBtn = new JButton("Appeler Renforts");
        callReinforcementsBtn.setBackground(new Color(76, 175, 80));
        callReinforcementsBtn.setForeground(Color.WHITE);
        callReinforcementsBtn.setFocusPainted(false);
        
        JButton markResolvedBtn = new JButton("Marquer Traité");
        markResolvedBtn.setBackground(new Color(33, 150, 243));
        markResolvedBtn.setForeground(Color.WHITE);
        markResolvedBtn.setFocusPainted(false);
        
        JButton deleteIncidentBtn = new JButton("Supprimer");
        deleteIncidentBtn.setBackground(new Color(244, 67, 54));
        deleteIncidentBtn.setForeground(Color.WHITE);
        deleteIncidentBtn.setFocusPainted(false);
        
        actionButtonPanel.add(refreshIncidentsBtn);
        actionButtonPanel.add(updateGravityBtn);
        actionButtonPanel.add(callReinforcementsBtn);
        actionButtonPanel.add(markResolvedBtn);
        actionButtonPanel.add(deleteIncidentBtn);
        
        gbc.gridx = 0; gbc.gridy = 2; gbc.gridwidth = 2; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(actionButtonPanel, gbc);
        
        // Actions
        refreshIncidentsBtn.addActionListener(this::refreshIncidentsList);
        updateGravityBtn.addActionListener(this::updateIncidentGravity);
        callReinforcementsBtn.addActionListener(this::callReinforcements);
        markResolvedBtn.addActionListener(this::markIncidentResolved);
        deleteIncidentBtn.addActionListener(this::deleteIncident);
        
        // Listener pour centrer sur l'incident sélectionné
        existingIncidentsCombo.addActionListener(this::onIncidentSelected);
        
        return panel;
    }
    
    private void setupEventHandlers() {
        vehicleCombo.addActionListener(e -> updateFieldsFromSelectedVehicle());
    }
    
    private void updateFieldsFromSelectedVehicle() {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected != null) {
            GeoPoint pos = selected.getPosition();
            longitudeField.setText(String.format("%.6f", pos.getLongitude()));
            latitudeField.setText(String.format("%.6f", pos.getLatitude()));
        }
    }
    
    private void updateVehiclePosition(ActionEvent e) {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected == null) return;
        
        try {
            double longitude = Double.parseDouble(longitudeField.getText().trim());
            double latitude = Double.parseDouble(latitudeField.getText().trim());
            
            // Validation
            if (longitude < -180 || longitude > 180) {
                throw new IllegalArgumentException("Longitude doit être entre -180° et 180°");
            }
            if (latitude < -90 || latitude > 90) {
                throw new IllegalArgumentException("Latitude doit être entre -90° et 90°");
            }
            
            // Mise à jour (inclut l'envoi automatique à la base de données)
            selected.setPosition(longitude, latitude);
            
            // Centrer automatiquement la vue sur le véhicule déplacé
            mapPanel.centerOnVehicle(selected);
            
            statusLabel.setText("Position mise à jour: " + selected.getId());
            statusLabel.setForeground(new Color(76, 175, 80));
            
            // Effacer le message après 3 secondes
            Timer timer = new Timer(3000, evt -> {
                statusLabel.setText("Prêt");
                statusLabel.setForeground(Color.BLACK);
            });
            timer.setRepeats(false);
            timer.start();
            
        } catch (NumberFormatException ex) {
            showError("Format de coordonnées invalide. Utilisez des nombres décimaux.");
        } catch (IllegalArgumentException ex) {
            showError(ex.getMessage());
        }
    }
    
    private void createIncident(ActionEvent e) {
        try {
            String type = "INCIDENT"; // Type générique
            double longitude = Double.parseDouble(incidentLonField.getText().trim());
            double latitude = Double.parseDouble(incidentLatField.getText().trim());
            int gravite = (Integer) graviteCombo.getSelectedItem();
            
            // Validation
            if (longitude < -180 || longitude > 180) {
                throw new IllegalArgumentException("Longitude doit être entre -180° et 180°");
            }
            if (latitude < -90 || latitude > 90) {
                throw new IllegalArgumentException("Latitude doit être entre -90° et 90°");
            }
            
            // Créer l'incident via l'API
            int incidentId = fr.cpe.sdmis.sim.api.ApiClient.createIncident(type, latitude, longitude, gravite);
            
            if (incidentId > 0) {
                statusLabel.setText("Incident créé (ID: " + incidentId + ")");
                statusLabel.setForeground(new Color(244, 67, 54));
                
                // Ajouter l'incident à la carte
                fr.cpe.sdmis.sim.model.Incident newIncident = new fr.cpe.sdmis.sim.model.Incident(
                    incidentId, type, new fr.cpe.sdmis.sim.model.GeoPoint(longitude, latitude), 
                    gravite, "SIGNALE"
                );
                mapPanel.addIncident(newIncident);
                
                // Centrer la carte sur l'incident
                mapPanel.centerOnLocation(longitude, latitude);
                
                // Actualiser la liste des incidents
                refreshIncidentsList(null);
                
                // Message de confirmation
                JOptionPane.showMessageDialog(this, 
                    "Incident créé avec succès!\n" +
                    "Position: " + longitude + "°, " + latitude + "°\n" +
                    "Gravité: " + gravite + "/5\n" +
                    "ID: " + incidentId,
                    "Incident créé", 
                    JOptionPane.INFORMATION_MESSAGE);
                
            } else {
                showError("Erreur lors de la création de l'incident");
            }
            
        } catch (NumberFormatException ex) {
            showError("Format de coordonnées invalide pour l'incident");
        } catch (IllegalArgumentException ex) {
            showError(ex.getMessage());
        }
    }
    
    private void refreshIncidentsList(ActionEvent e) {
        existingIncidentsCombo.removeAllItems();
        
        // Récupérer les incidents depuis l'API
        String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
        if (incidentsJson != null && !incidentsJson.equals("[]")) {
            loadActiveIncidentsIntoCombo(incidentsJson);
        }
        
        statusLabel.setText("Liste des incidents actualisée");
        statusLabel.setForeground(new Color(96, 125, 139));
    }
    
    private void loadActiveIncidentsIntoCombo(String json) {
        // Charger seulement les incidents non traités (statut != "TRAITE")
        try {
            // Parsing basique pour trouver les incidents actifs
            String[] incidents = json.split("\\{\"id\":");
            
            for (int i = 1; i < incidents.length; i++) {
                String incidentData = incidents[i];
                
                // Extraire l'ID
                int id = Integer.parseInt(incidentData.split(",")[0].trim());
                
                // Extraire le statut
                String statut = "SIGNALE"; // par défaut
                if (incidentData.contains("\"statut\":")) {
                    statut = incidentData.split("\"statut\":\"")[1].split("\"")[0];
                }
                
                // Extraire la gravité
                int gravite = 1;
                if (incidentData.contains("\"gravite\":")) {
                    gravite = Integer.parseInt(incidentData.split("\"gravite\":")[1].split(",")[0].trim());
                }
                
                // Ajouter seulement si pas traité
                if (!"TRAITE".equals(statut)) {
                    String displayText = "Incident #" + id + " - Gravité " + gravite + " (" + statut + ")";
                    existingIncidentsCombo.addItem(displayText);
                }
            }
        } catch (Exception e) {
            System.err.println("Erreur parsing incidents pour combo : " + e.getMessage());
        }
    }
    
    private void updateIncidentGravity(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();
        Integer newGravity = (Integer) newGraviteCombo.getSelectedItem();
        
        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }
        
        // Extraire l'ID de l'incident
        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) return;
        
        // Appeler l'API pour modifier la gravité
        boolean success = fr.cpe.sdmis.sim.api.ApiClient.updateIncident(incidentId, newGravity, "SIGNALE");
        
        if (success) {
            statusLabel.setText("Gravité modifiée pour incident #" + incidentId + " → " + newGravity);
            statusLabel.setForeground(new Color(255, 193, 7));
            
            // Actualiser la liste et la carte
            refreshIncidentsList(null);
            updateIncidentOnMap(incidentId, newGravity, "SIGNALE");
            
            JOptionPane.showMessageDialog(this,
                "Gravité mise à jour!\n" +
                "Incident #" + incidentId + "\n" +
                "Nouvelle gravité: " + newGravity + "/5",
                "Gravité modifiée",
                JOptionPane.INFORMATION_MESSAGE);
        } else {
            showError("Erreur lors de la modification de la gravité");
        }
    }
    
    private void callReinforcements(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();
        
        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }
        
        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) return;
        
        statusLabel.setText("Renforts appelés pour incident #" + incidentId + " - ETA 15 minutes");
        statusLabel.setForeground(new Color(76, 175, 80));
        
        JOptionPane.showMessageDialog(this,
            "Renforts appelés avec succès!\n" +
            "Incident #" + incidentId + "\n" +
            "ETA: 15 minutes\n" +
            "Unités en route: 2 camions, 1 ambulance",
            "Renforts en route",
            JOptionPane.INFORMATION_MESSAGE);
    }
    
    private void markIncidentResolved(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();
        
        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }
        
        int result = JOptionPane.showConfirmDialog(this,
            "Êtes-vous sûr de vouloir marquer cet incident comme traité ?\n" +
            "Il sera retiré de la liste des incidents actifs.",
            "Confirmer traitement",
            JOptionPane.YES_NO_OPTION);
            
        if (result == JOptionPane.YES_OPTION) {
            int incidentId = extractIncidentId(selectedIncident);
            if (incidentId == -1) return;
            
            // Marquer comme traité dans l'API
            boolean success = fr.cpe.sdmis.sim.api.ApiClient.updateIncident(incidentId, 
                getCurrentGravity(selectedIncident), "TRAITE");
            
            if (success) {
                statusLabel.setText("Incident #" + incidentId + " marqué comme traité");
                statusLabel.setForeground(new Color(33, 150, 243));
                
                // Retirer de la carte et actualiser la liste
                mapPanel.removeIncident(incidentId);
                refreshIncidentsList(null);
                
                JOptionPane.showMessageDialog(this,
                    "Incident traité avec succès!\n" +
                    "Incident #" + incidentId + " retiré des incidents actifs.",
                    "Incident traité",
                    JOptionPane.INFORMATION_MESSAGE);
            } else {
                showError("Erreur lors du marquage comme traité");
            }
        }
    }
    
    private void deleteIncident(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();
        
        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }
        
        int result = JOptionPane.showConfirmDialog(this,
            "Êtes-vous sûr de vouloir supprimer définitivement cet incident ?\n" +
            "Cette action est irréversible.",
            "Confirmer suppression",
            JOptionPane.YES_NO_OPTION,
            JOptionPane.WARNING_MESSAGE);
            
        if (result == JOptionPane.YES_OPTION) {
            int incidentId = extractIncidentId(selectedIncident);
            if (incidentId == -1) return;
            
            // Supprimer via l'API
            boolean success = fr.cpe.sdmis.sim.api.ApiClient.deleteIncident(incidentId);
            
            if (success) {
                statusLabel.setText("Incident #" + incidentId + " supprimé");
                statusLabel.setForeground(new Color(244, 67, 54));
                
                // Retirer de la carte et actualiser la liste
                mapPanel.removeIncident(incidentId);
                refreshIncidentsList(null);
                
                JOptionPane.showMessageDialog(this,
                    "Incident supprimé avec succès!\n" +
                    "Incident #" + incidentId + " définitivement supprimé.",
                    "Incident supprimé",
                    JOptionPane.INFORMATION_MESSAGE);
            } else {
                showError("Erreur lors de la suppression");
            }
        }
    }
    
    private int extractIncidentId(String incidentText) {
        try {
            // Format: "Incident #X - Gravité Y (STATUT)"
            return Integer.parseInt(incidentText.split("#")[1].split(" ")[0]);
        } catch (Exception e) {
            showError("Erreur extraction ID incident");
            return -1;
        }
    }
    
    private int getCurrentGravity(String incidentText) {
        try {
            // Format: "Incident #X - Gravité Y (STATUT)"
            return Integer.parseInt(incidentText.split("Gravité ")[1].split(" ")[0]);
        } catch (Exception e) {
            return 1; // Par défaut
        }
    }
    
    private void onIncidentSelected(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();
        
        if (selectedIncident != null && !selectedIncident.isEmpty()) {
            int incidentId = extractIncidentId(selectedIncident);
            if (incidentId != -1) {
                // Trouver l'incident sur la carte et centrer dessus
                fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
                if (incident != null) {
                    // Centrer la carte sur l'incident
                    mapPanel.centerOnLocation(incident.getPosition().getLongitude(), 
                                            incident.getPosition().getLatitude());
                    
                    // Mettre à jour la gravité dans le combo pour correspondre à l'incident
                    newGraviteCombo.setSelectedItem(incident.getGravite());
                    
                    statusLabel.setText("Incident #" + incidentId + " sélectionné - Gravité " + incident.getGravite());
                    statusLabel.setForeground(new Color(33, 150, 243));
                } else {
                    // Si l'incident n'est pas sur la carte, essayer de le récupérer depuis l'API
                    centerOnIncidentFromAPI(incidentId);
                }
            }
        }
    }
    
    private fr.cpe.sdmis.sim.model.Incident findIncidentOnMap(int incidentId) {
        for (fr.cpe.sdmis.sim.model.Incident incident : mapPanel.getIncidents()) {
            if (incident.getId() == incidentId) {
                return incident;
            }
        }
        return null;
    }
    
    private void centerOnIncidentFromAPI(int incidentId) {
        // Récupérer les détails de l'incident depuis l'API
        String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
        if (incidentsJson != null) {
            try {
                // Parsing pour trouver l'incident spécifique
                if (incidentsJson.contains("\"id\":" + incidentId)) {
                    String incidentPart = incidentsJson.split("\"id\":" + incidentId)[1].split("}")[0];
                    
                    double latitude = Double.parseDouble(incidentPart.split("\"latitude\":")[1].split(",")[0].trim());
                    double longitude = Double.parseDouble(incidentPart.split("\"longitude\":")[1].split(",")[0].trim());
                    int gravite = Integer.parseInt(incidentPart.split("\"gravite\":")[1].split(",")[0].trim());
                    
                    // Centrer sur les coordonnées
                    mapPanel.centerOnLocation(longitude, latitude);
                    
                    // Mettre à jour la gravité
                    newGraviteCombo.setSelectedItem(gravite);
                    
                    statusLabel.setText("Incident #" + incidentId + " localisé - Gravité " + gravite);
                    statusLabel.setForeground(new Color(33, 150, 243));
                }
            } catch (Exception e) {
                System.err.println("Erreur localisation incident : " + e.getMessage());
                statusLabel.setText("Erreur localisation incident #" + incidentId);
                statusLabel.setForeground(Color.RED);
            }
        }
    }
    
    private void updateIncidentOnMap(int incidentId, int newGravity, String statut) {
        // Mettre à jour l'incident sur la carte
        for (fr.cpe.sdmis.sim.model.Incident incident : mapPanel.getIncidents()) {
            if (incident.getId() == incidentId) {
                incident.setGravite(newGravity);
                incident.setStatut(statut);
                mapPanel.repaint();
                break;
            }
        }
    }
    
    private void findNearestVehicle(ActionEvent e) {
        try {
            // Récupérer les coordonnées de l'incident
            double incidentLon = Double.parseDouble(incidentLonField.getText().trim());
            double incidentLat = Double.parseDouble(incidentLatField.getText().trim());
            
            // Trouver le véhicule le plus proche
            Vehicle nearestVehicle = findNearestVehicleToLocation(incidentLon, incidentLat);
            
            if (nearestVehicle != null) {
                // Sélectionner le véhicule dans la combo
                vehicleCombo.setSelectedItem(nearestVehicle);
                updateFieldsFromSelectedVehicle();
                
                // Centrer la carte sur le véhicule
                mapPanel.centerOnVehicle(nearestVehicle);
                
                // Calculer la distance
                double distance = calculateDistance(incidentLon, incidentLat, 
                                                 nearestVehicle.getPosition().getLongitude(),
                                                 nearestVehicle.getPosition().getLatitude());
                
                statusLabel.setText("Véhicule le plus proche: " + nearestVehicle.getId() + 
                                  " (distance: " + String.format("%.2f km", distance) + ")");
                statusLabel.setForeground(new Color(255, 152, 0));
                
                // Message informatif
                JOptionPane.showMessageDialog(this,
                    "Véhicule le plus proche trouvé!\n" +
                    "Véhicule: " + nearestVehicle.getId() + "\n" +
                    "Position: " + String.format("%.4f°, %.4f°", 
                                               nearestVehicle.getPosition().getLongitude(),
                                               nearestVehicle.getPosition().getLatitude()) + "\n" +
                    "Distance estimée: " + String.format("%.2f km", distance),
                    "Véhicule trouvé",
                    JOptionPane.INFORMATION_MESSAGE);
                
            } else {
                showError("Aucun véhicule disponible");
            }
            
        } catch (NumberFormatException ex) {
            showError("Veuillez d'abord entrer des coordonnées d'incident valides");
        }
    }
    
    private Vehicle findNearestVehicleToLocation(double targetLon, double targetLat) {
        Vehicle nearest = null;
        double minDistance = Double.MAX_VALUE;
        
        for (Vehicle vehicle : vehicles) {
            GeoPoint pos = vehicle.getPosition();
            double distance = calculateDistance(targetLon, targetLat, 
                                              pos.getLongitude(), pos.getLatitude());
            
            if (distance < minDistance) {
                minDistance = distance;
                nearest = vehicle;
            }
        }
        
        return nearest;
    }
    
    /**
     * Calcule la distance approximative entre deux points GPS en kilomètres
     * Utilise la formule de Haversine simplifiée
     */
    private double calculateDistance(double lon1, double lat1, double lon2, double lat2) {
        // Conversion en radians
        double lat1Rad = Math.toRadians(lat1);
        double lat2Rad = Math.toRadians(lat2);
        double deltaLatRad = Math.toRadians(lat2 - lat1);
        double deltaLonRad = Math.toRadians(lon2 - lon1);
        
        // Formule de Haversine
        double a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
                   Math.cos(lat1Rad) * Math.cos(lat2Rad) *
                   Math.sin(deltaLonRad / 2) * Math.sin(deltaLonRad / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        // Rayon de la Terre en kilomètres
        double earthRadius = 6371.0;
        
        return earthRadius * c;
    }
    
    private void showError(String message) {
        statusLabel.setText("Erreur: " + message);
        statusLabel.setForeground(Color.RED);
        JOptionPane.showMessageDialog(this, message, "Erreur", JOptionPane.ERROR_MESSAGE);
    }
}