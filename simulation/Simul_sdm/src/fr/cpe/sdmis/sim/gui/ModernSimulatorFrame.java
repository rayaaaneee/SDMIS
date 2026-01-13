package fr.cpe.sdmis.sim.gui;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Cursor;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.GridLayout;
import java.awt.Insets;
import java.awt.event.ActionEvent;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.util.ArrayList;
import java.util.List;

import javax.swing.AbstractAction;
import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.DefaultComboBoxModel;
import javax.swing.JButton;
import javax.swing.JComboBox;
import javax.swing.JComponent;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JMenu;
import javax.swing.JMenuBar;
import javax.swing.JMenuItem;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JPopupMenu;
import javax.swing.JRootPane;
import javax.swing.JScrollPane;
import javax.swing.JTabbedPane;
import javax.swing.JTextField;
import javax.swing.KeyStroke;
import javax.swing.SwingUtilities;
import javax.swing.Timer;
import javax.swing.border.TitledBorder;

import fr.cpe.sdmis.sim.model.FireStation;
import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Vehicle;

public class ModernSimulatorFrame extends JFrame {

    // Palette de couleurs moderne et cohérente
    private static final Color PRIMARY_COLOR = new Color(33, 150, 243); // Bleu professionnel
    private static final Color SECONDARY_COLOR = new Color(66, 66, 66); // Gris foncé
    private static final Color ACCENT_COLOR = new Color(255, 152, 0); // Orange
    private static final Color SUCCESS_COLOR = new Color(76, 175, 80); // Vert
    private static final Color DANGER_COLOR = new Color(244, 67, 54); // Rouge
    private static final Color BACKGROUND_COLOR = new Color(250, 250, 250); // Gris très clair
    private static final Color TEXT_COLOR = new Color(33, 33, 33); // Presque noir
    private static final Color BORDER_COLOR = new Color(224, 224, 224); // Gris clair

    private final List<Vehicle> vehicles = new ArrayList<>();
    private final MapPanel mapPanel;
    private final JComboBox<Vehicle> vehicleCombo;
    private final JTextField longitudeField;
    private final JTextField latitudeField;
    private final JLabel statusLabel;

    // Champs pour les incidents
    private final JTextField incidentLonField;
    private final JTextField incidentLatField;
    private final JComboBox<Integer> graviteCombo;
    private final JComboBox<String> typeIncidentCombo;

    // Champs pour la gestion d'incidents existants
    private final JComboBox<String> existingIncidentsCombo;
    private final JComboBox<Integer> newGraviteCombo;
    private final JComboBox<String> actionCombo;

    // Champs pour modifier la position d'un incident
    private final JTextField newIncidentLonField;
    private final JTextField newIncidentLatField;

    // Panneau de détails d'incident
    private JPanel incidentDetailsPanel;
    private JLabel detailIdLabel;
    private JLabel detailTypeLabel;
    private JLabel detailPositionLabel;
    private JLabel detailGraviteLabel;
    private JLabel detailStatutLabel;
    private JLabel detailDescriptionLabel;

    // Panneau de détails de véhicule (NOUVEAU)
    private JLabel vehicleImmatriculationLabel;
    private JLabel vehicleNomRadioLabel;
    private JLabel vehicleStatutLabel;
    private JLabel vehicleDisponibiliteLabel;
    private JLabel vehicleCaserneLabel;
    private JLabel vehicleTypeLabel;
    private JLabel vehicleCapaciteEauLabel;
    private JLabel vehicleEchelleLabel;
    private JLabel vehicleMedicaliseLabel;
    private JLabel vehiclePlacesLabel;
    private JLabel vehicleHauteurLabel;
    private JLabel vehiclePoidsLabel;
    private JPanel vehicleDetailsPanel;

    // Simulation de véhicules
    private VehicleSimulation vehicleSimulation;

    // Ajouter tout en haut avec les autres variables
    private fr.cpe.sdmis.sim.utils.MicrobitLink microbitLink;
    private String selectedComPort = null;

    // Timer pour l'envoi continu des positions GPS (IoT)
    private Timer telemetryTimer;
    private int currentVehicleIndexForTelemetry = 0;

    public ModernSimulatorFrame() {
        super("SDMIS - Simulateur de Camions");

        // 1. Initialiser le lien Microbit (Mode Console par défaut)
        this.microbitLink = new fr.cpe.sdmis.sim.utils.MicrobitLink();

        // NE PAS initialiser les véhicules avec des positions par défaut
        // Les positions seront chargées depuis la base de données
        // vehicles.add(new Vehicle("TRUCK-1", 1, new GeoPoint(4.8357, 45.7640)));
        // vehicles.add(new Vehicle("TRUCK-2", 2, new GeoPoint(4.8400, 45.7680)));
        // Créer les composants
        mapPanel = MapFactory.createMapPanel(vehicles);
        vehicleCombo = new JComboBox<>(vehicles.toArray(new Vehicle[0]));
        longitudeField = new JTextField("4.8357", 12);
        latitudeField = new JTextField("45.7640", 12);
        statusLabel = new JLabel("Prêt");

        // Initialiser les champs incidents avec les vrais types de la BDD
        incidentLonField = new JTextField("4.8357", 12);
        incidentLatField = new JTextField("45.7640", 12);
        graviteCombo = new JComboBox<>(new Integer[] { 1, 2, 3, 4, 5 });
        typeIncidentCombo = new JComboBox<>(
                new String[] { "Feu Appartement", "Malaise Cardiaque", "Accident Route", "Fuite Produit Chimique" });

        // Champs pour gestion d'incidents existants
        existingIncidentsCombo = new JComboBox<>();
        newGraviteCombo = new JComboBox<>(new Integer[] { 1, 2, 3, 4, 5 });
        actionCombo = new JComboBox<>(new String[] { "APPELER_RENFORTS" });

        // Champs pour modifier la position d'un incident
        newIncidentLonField = new JTextField("4.8357", 12);
        newIncidentLatField = new JTextField("45.7640", 12);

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

        startContinuousTelemetry();

        // Démarrer automatiquement la simulation pour le suivi des routes
        SwingUtilities.invokeLater(() -> {
            if (!vehicles.isEmpty()) {
                vehicleSimulation = new VehicleSimulation(vehicles, mapPanel);
                vehicleSimulation.startSimulation();
                mapPanel.setActiveSimulation(vehicleSimulation); // Connecter pour dessiner les routes
                System.out.println("✅ Simulation démarrée automatiquement - prête pour suivi des routes");
            }
        });
    }

    /**
     * Envoie les positions GPS des véhicules une par une en boucle.
     * Permet de ne pas saturer la bande passante radio/série.
     */
    private void startContinuousTelemetry() {
        if (telemetryTimer != null && telemetryTimer.isRunning()) {
            return;
        }

        // TIMER
        telemetryTimer = new Timer(500, e -> {
            if (vehicles.isEmpty())
                return;

            if (currentVehicleIndexForTelemetry >= vehicles.size()) {
                currentVehicleIndexForTelemetry = 0;
            }

            Vehicle v = vehicles.get(currentVehicleIndexForTelemetry);

            if (microbitLink != null) {
                // Envoi simple (la structure des bytes est maintenant corrigée)
                microbitLink.sendPosMessage(
                    v.getDatabaseId(), 
                    v.getPosition().getLatitude(), 
                    v.getPosition().getLongitude());
            }

            currentVehicleIndexForTelemetry++;
        });

        telemetryTimer.start();
        System.out.println("Télémétrie activée");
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

        JMenu configMenu = new JMenu("Configuration IoT");
        JMenuItem disconnectItem = new JMenuItem("DÉCONNECTER (Retour Mode Simulation)");
        disconnectItem.setFont(new Font("Segoe UI", Font.BOLD, 12));
        disconnectItem.setForeground(Color.RED);
        disconnectItem.addActionListener(e -> {
            // Action brutale : on coupe tout
            microbitLink.disconnect();
            statusLabel.setText("🔌 Mode Simulation Console (Déconnecté)");
            statusLabel.setForeground(Color.BLACK);
            JOptionPane.showMessageDialog(this, "Retour au mode Simulation Console activé.");
        });
        configMenu.add(disconnectItem);
        configMenu.addSeparator();
        JMenu portMenu = new JMenu("Port Micro:bit");
        portMenu.setIcon(null);

        // Lister les ports COM disponibles
        com.fazecast.jSerialComm.SerialPort[] ports = com.fazecast.jSerialComm.SerialPort.getCommPorts();

        // Groupe pour que les boutons radio soient exclusifs (un seul sélectionné)
        javax.swing.ButtonGroup group = new javax.swing.ButtonGroup();

        // Option "Aucun / Déconnecter"
        javax.swing.JRadioButtonMenuItem noPortItem = new javax.swing.JRadioButtonMenuItem(
                "Aucun (Simulation Console)");
        noPortItem.setSelected(true);
        noPortItem.addActionListener(e -> {
            microbitLink.disconnect(); // Passe en mode console
            statusLabel.setText("Mode Simulation Console");
            statusLabel.setForeground(SECONDARY_COLOR);
        });

        if (ports.length == 0) {
            JMenuItem emptyItem = new JMenuItem("(Aucun port détecté)");
            emptyItem.setEnabled(false);
            portMenu.add(emptyItem);
        } else {
            for (com.fazecast.jSerialComm.SerialPort p : ports) {
                javax.swing.JRadioButtonMenuItem portItem = new javax.swing.JRadioButtonMenuItem(
                        p.getSystemPortName() + " - " + p.getDescriptivePortName());
                group.add(portItem);
                portItem.addActionListener(e -> {
                    microbitLink.connect(p.getSystemPortName()); // Connecte physiquement

                    if (microbitLink.isPhysicalConnection()) {
                        statusLabel.setText("Connecté IoT: " + p.getSystemPortName());
                        statusLabel.setForeground(SUCCESS_COLOR);
                    } else {
                        statusLabel.setText("Erreur connexion IoT");
                        noPortItem.setSelected(true);
                    }
                });
                portMenu.add(portItem);
            }
        }

        configMenu.add(portMenu);

        // Ajouter un bouton pour rafraîchir la liste (pratique si on branche l'USB
        // après)
        JMenuItem refreshItem = new JMenuItem("Rafraîchir la liste");
        refreshItem.addActionListener(e -> {
            // Astuce : recréer la barre de menu pour rafraîchir
            setJMenuBar(createMenuBar());
            revalidate();
        });
        configMenu.addSeparator();
        configMenu.add(refreshItem);

        // Ajouter les menus à la barre (dans l'ordre)
        menuBar.add(viewMenu);
        menuBar.add(incidentMenu);
        menuBar.add(configMenu);

        return menuBar;
    }

<<<<<<<<< Temporary merge branch 1
=========
    // --- POUR LA TABLETTE ---
    public void sendMessageToMicrobit(String message) {
        if (microbitLink != null) {
            microbitLink.sendMessage(message);
        } else {
            System.out.println("Pas de Micro:bit connecté, message ignoré par le hardware.");
        }
    }

    public boolean isMicrobitConnected() {
        return microbitLink != null;
    }

>>>>>>>>> Temporary merge branch 2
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

        // Charger les incidents existants sur la carte
        loadExistingIncidents();

        // Forcer le rafraîchissement de la carte
        mapPanel.repaint();

        statusLabel.setText("Données chargées depuis la base");
        statusLabel.setForeground(new Color(76, 175, 80));
    }

    private void loadFireStationsFromApi() {
        System.out.println("🏢 Chargement des casernes depuis la base de données...");

        // Méthode simple comme pour les incidents
        String casernesJson = fr.cpe.sdmis.sim.api.ApiClient.getAllCasernes();
        if (casernesJson != null && !casernesJson.equals("[]")) {
            System.out.println("Casernes récupérées depuis l'API : " + casernesJson);
            try {
                loadCasernesFromJson(casernesJson);
                return;
            } catch (Exception e) {
                System.err.println("Erreur parsing casernes : " + e.getMessage());
                e.printStackTrace();
            }
        }

        // Fallback vers l'ancienne méthode si la nouvelle échoue
        List<FireStation> stations = fr.cpe.sdmis.sim.api.ApiClient.getFireStations();
        if (stations.isEmpty()) {
            System.out.println("⚠️ Aucune caserne récupérée (fallback sur les positions par défaut)");
            return;
        }

        mapPanel.setFireStations(stations);
        System.out.println("✅ Casernes positionnées sur la carte: " + stations.size());
    }

    /**
     * Charge les casernes depuis le JSON de l'API (format complet
     * infrastructure)
     */
    private void loadCasernesFromJson(String json) {
        List<FireStation> stations = new ArrayList<>();

        try {
            // Parser le JSON pour extraire chaque caserne (format complet)
            String[] caserneParts = json.split("\\},\\{");

            for (String casernePart : caserneParts) {
                // Nettoyer les crochets et accolades
                casernePart = casernePart.replace("[{", "").replace("}]", "").replace("{", "").replace("}", "");

                try {
                    // Extraire les informations de la caserne (format complet infrastructure)
                    int id = extractIntValue(casernePart, "\"id\":");
                    if (id == 0) {
                        continue; // Ignorer si pas d'ID valide
                    }

                    String nom = extractStringValue(casernePart, "\"nom\":");
                    double latitude = extractDoubleValue(casernePart, "\"latitude\":");
                    double longitude = extractDoubleValue(casernePart, "\"longitude\":");
                    int capacite = extractIntValue(casernePart, "\"capaciteParking\":");

                    System.out.println(
                            "🎯 DEBUG CASERNE #" + id + " - Coordonnées: lat=" + latitude + ", lon=" + longitude);

                    // Vérifier que les coordonnées sont valides
                    if (latitude == 0.0 || longitude == 0.0) {
                        System.out.println("⚠️ ATTENTION: Caserne #" + id + " a des coordonnées nulles - ignorée");
                        continue;
                    }

                    // Créer la caserne
                    FireStation station = new FireStation(id, nom, latitude, longitude, capacite);
                    stations.add(station);

                    System.out.println("✅ Caserne chargée: " + nom + " à (" + longitude + ", " + latitude + ")");

                } catch (Exception e) {
                    System.err.println("Erreur parsing caserne: " + e.getMessage());
                }
            }

            // Mettre à jour la carte
            mapPanel.setFireStations(stations);
            System.out.println("✅ " + stations.size() + " casernes chargées depuis la BDD et affichées sur la carte");

        } catch (Exception e) {
            System.err.println("Erreur générale parsing casernes: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void loadLastVehiclePositions() {
        System.out.println("🔍 Chargement des positions des véhicules depuis la base de données...");

        // Récupérer les véhicules complets avec toutes leurs informations depuis l'API
        String vehiclesJson = fr.cpe.sdmis.sim.api.ApiClient.getAllVehiclesOld(); // Utiliser directement l'API complète
        if (vehiclesJson != null && !vehiclesJson.equals("[]")) {
            System.out.println("Véhicules complets récupérés depuis l'API : " + vehiclesJson);
            try {
                // Charger les véhicules complets avec toutes les informations
                loadCompleteVehiclesFromAPI(vehiclesJson);
                if (!vehicles.isEmpty()) {
                    System.out.println("✅ " + vehicles.size() + " véhicules chargés depuis la base de données");
                    return;
                }
            } catch (Exception e) {
                System.err.println("Erreur parsing véhicules complets depuis API : " + e.getMessage());
                e.printStackTrace();
            }
        }

        // Fallback vers l'API simplifiée si l'API complète échoue
        vehiclesJson = fr.cpe.sdmis.sim.api.ApiClient.getAllVehicles();
        if (vehiclesJson != null && !vehiclesJson.equals("[]")) {
            System.out.println("Véhicules récupérés depuis l'API : " + vehiclesJson);
            try {
                // Utiliser l'ancienne méthode pour l'API simplifiée
                updateVehiclePositionsFromApiVehicles(vehiclesJson);
                if (!vehicles.isEmpty()) {
                    System.out.println("✅ " + vehicles.size() + " véhicules chargés depuis l'API simplifiée");
                    return;
                }
            } catch (Exception e) {
                System.err.println("Erreur parsing véhicules simplifiés depuis API : " + e.getMessage());
            }
        }

        // Fallback : récupérer les dernières positions séparément
        String positionsJson = fr.cpe.sdmis.sim.api.ApiClient.getLatestVehiclePositions();
        if (positionsJson != null && !positionsJson.equals("[]")) {
            System.out.println("Dernières positions récupérées : " + positionsJson);
            try {
                updateVehiclePositionsFromJson(positionsJson);
                if (!vehicles.isEmpty()) {
                    System.out.println("✅ " + vehicles.size() + " véhicules mis à jour avec les dernières positions");
                    return;
                }
            } catch (Exception e) {
                System.err.println("Erreur parsing positions : " + e.getMessage());
            }
        }

        // Dernier fallback : initialiser avec des positions par défaut si aucun
        // véhicule n'a été chargé
        if (vehicles.isEmpty()) {
            System.out.println("⚠️ Aucune donnée trouvée en base - initialisation avec positions par défaut");
            initializeDefaultVehicles();
        } else {
            System.out.println("✅ Positions des véhicules chargées depuis la base de données");
        }
    }

    /**
     * Initialise les véhicules avec des positions par défaut si aucune donnée
     * n'est trouvée en base
     */
    private void initializeDefaultVehicles() {
        System.out.println("🚛 Initialisation des véhicules par défaut...");

        vehicles.add(new Vehicle("TRUCK-1", 1, new GeoPoint(4.8357, 45.7640)));
        vehicles.add(new Vehicle("TRUCK-2", 2, new GeoPoint(4.8400, 45.7680)));

        // Mettre à jour le JComboBox
        vehicleCombo.setModel(new DefaultComboBoxModel<>(vehicles.toArray(new Vehicle[0])));

        System.out.println("✅ 2 véhicules par défaut initialisés");
        System.out.println("⚠️ ATTENTION : Ces positions ne sont pas sauvegardées en base !");
        System.out.println("💡 Conseil : Utilisez 'Mettre à jour position' pour sauvegarder les positions en base");
    }

    /**
     * Charge les véhicules complets avec toutes leurs informations depuis l'API
     * Format simplifié:
     * [{"vehicleId":1,"name":"FPT-CONF","lat":45.74,"lon":4.819,...}]
     */
    private void loadCompleteVehiclesFromAPI(String json) {
        System.out.println("🚛 Chargement des véhicules complets depuis l'API...");

        try {
            // Vider la liste actuelle
            vehicles.clear();

            // Parser le JSON pour extraire chaque véhicule
            // Format simplifié attendu :
            // [{"vehicleId":1,"name":"FPT-CONF","lat":45.74,"lon":4.819,...}]
            String[] vehicleParts = json.split("\\},\\{");

            for (String vehiclePart : vehicleParts) {
                // Nettoyer les crochets et accolades
                vehiclePart = vehiclePart.replace("[{", "").replace("}]", "").replace("{", "").replace("}", "");

                try {
                    // Extraire les informations du véhicule (format simplifié)
                    int id = extractIntValue(vehiclePart, "\"vehicleId\":");
                    if (id == 0) {
                        continue; // Ignorer si pas d'ID valide
                    }

                    String name = extractStringValue(vehiclePart, "\"name\":");
                    String immatriculation = extractStringValue(vehiclePart, "\"immatriculation\":");
                    String nomRadio = extractStringValue(vehiclePart, "\"nomRadio\":");
                    String statut = extractStringValue(vehiclePart, "\"statut\":");
                    boolean disponibilite = extractBooleanValue(vehiclePart, "\"disponibilite\":");

                    // Caractéristiques techniques
                    int capaciteEau = extractIntValue(vehiclePart, "\"capaciteEau\":");
                    int porteeEchelle = extractIntValue(vehiclePart, "\"porteeEchelle\":");
                    boolean estMedicalise = extractBooleanValue(vehiclePart, "\"estMedicalise\":");
                    int placesAssis = extractIntValue(vehiclePart, "\"placesAssis\":");
                    double hauteur = extractDoubleValue(vehiclePart, "\"hauteur\":");
                    double poids = extractDoubleValue(vehiclePart, "\"poids\":");

                    // Position (format simplifié: lat/lon)
                    double latitude = extractDoubleValue(vehiclePart, "\"lat\":");
                    double longitude = extractDoubleValue(vehiclePart, "\"lon\":");

                    System.out.println("🎯 DEBUG VÉHICULE #" + id + " - Coordonnées extraites: lat=" + latitude
                            + ", lon=" + longitude);

                    // Caserne
                    String caserneNom = extractStringValue(vehiclePart, "\"caserneNom\":");
                    int caserneId = extractIntValue(vehiclePart, "\"caserneId\":");
                    if (caserneNom.isEmpty()) {
                        caserneNom = "Caserne " + caserneId;
                    }

                    // Vérifier que les coordonnées sont valides
                    if (latitude == 0.0 || longitude == 0.0) {
                        System.out.println("⚠️ ATTENTION: Véhicule #" + id
                                + " a des coordonnées nulles - utilisation de position par défaut");
                        // Utiliser des positions par défaut si les coordonnées sont nulles
                        if (id == 1) {
                            latitude = 45.7640;
                            longitude = 4.8357;
                        } else if (id == 2) {
                            latitude = 45.7680;
                            longitude = 4.8400;
                        } else {
                            latitude = 45.7500 + (id * 0.001);
                            longitude = 4.8300 + (id * 0.001);
                        }
                        System.out.println("🔄 Position par défaut appliquée: lat=" + latitude + ", lon=" + longitude);
                    }

                    // Utiliser le nom radio ou le name, avec fallback
                    String finalNomRadio = !nomRadio.isEmpty() ? nomRadio : (!name.isEmpty() ? name : "TRUCK-" + id);

                    // Créer le véhicule complet
                    Vehicle vehicle = new Vehicle(
                            finalNomRadio,
                            id,
                            new GeoPoint(longitude, latitude),
                            immatriculation,
                            finalNomRadio,
                            statut,
                            disponibilite,
                            capaciteEau,
                            porteeEchelle,
                            estMedicalise,
                            placesAssis,
                            hauteur,
                            poids,
                            caserneNom,
                            caserneId);

                    vehicles.add(vehicle);

                    System.out.println("✅ Véhicule chargé: " + vehicle.getNomRadio()
                            + " (" + vehicle.getImmatriculation() + ") - " + vehicle.getVehicleType()
                            + " à (" + longitude + ", " + latitude + ")");

                } catch (Exception e) {
                    System.err.println("Erreur parsing véhicule individuel : " + e.getMessage());
                    e.printStackTrace();
                    continue;
                }
            }

            System.out.println("🎉 " + vehicles.size() + " véhicules chargés avec succès");

            // Mettre à jour le JComboBox avec les nouveaux véhicules
            vehicleCombo.setModel(new DefaultComboBoxModel<>(vehicles.toArray(new Vehicle[0])));

            // Mettre à jour l'affichage
            updateFieldsFromSelectedVehicle();
            mapPanel.repaint();

        } catch (Exception e) {
            System.err.println("Erreur parsing véhicules complets : " + e.getMessage());
            e.printStackTrace();

            // Fallback vers l'ancienne méthode
            updateVehiclePositionsFromApiVehicles(json);
        }
    }

    /**
     * Extrait une valeur booléenne du JSON
     */
    private boolean extractBooleanValue(String json, String key) {
        try {
            int startIndex = json.indexOf(key);
            if (startIndex == -1) {
                return false;
            }

            startIndex += key.length();
            String remaining = json.substring(startIndex);

            // Trouver la fin de la valeur
            int endIndex = remaining.indexOf(",");
            if (endIndex == -1) {
                endIndex = remaining.length();
            }

            String value = remaining.substring(0, endIndex).trim();
            return "true".equals(value);
        } catch (Exception e) {
            return false;
        }
    }

    private void updateVehiclePositionsFromJson(String json) {
        // Parsing basique pour récupérer les dernières positions
        // Format attendu :
        // [{"id":1,"vehiculeId":1,"latitude":45.7640,"longitude":4.8357,"timestamp":"..."}]

        System.out.println("🔍 Mise à jour des positions depuis JSON des positions...");

        // S'assurer que nous avons au moins les véhicules de base
        if (vehicles.isEmpty()) {
            System.out.println("⚠️ Aucun véhicule existant - création des véhicules de base");
            vehicles.add(new Vehicle("TRUCK-1", 1, new GeoPoint(4.8357, 45.7640)));
            vehicles.add(new Vehicle("TRUCK-2", 2, new GeoPoint(4.8400, 45.7680)));
        }

        if (json.contains("\"vehiculeId\":1")) {
            // Extraire la dernière position du véhicule 1
            String[] parts = json.split("\"vehiculeId\":1");
            if (parts.length > 1) {
                String lastPart = parts[parts.length - 1];
                double[] coords = extractCoordinates(lastPart);
                if (coords != null && vehicles.size() > 0) {
                    vehicles.get(0).setPosition(coords[0], coords[1]);
                    System.out.println("✅ TRUCK-1 repositionné depuis la base à : " + coords[0] + ", " + coords[1]);
                }
            }
        }

        if (json.contains("\"vehiculeId\":2")) {
            // Extraire la dernière position du véhicule 2
            String[] parts = json.split("\"vehiculeId\":2");
            if (parts.length > 1) {
                String lastPart = parts[parts.length - 1];
                double[] coords = extractCoordinates(lastPart);
                if (coords != null && vehicles.size() > 1) {
                    vehicles.get(1).setPosition(coords[0], coords[1]);
                    System.out.println("✅ TRUCK-2 repositionné depuis la base à : " + coords[0] + ", " + coords[1]);
                }
            }
        }

        // Mettre à jour l'affichage
        vehicleCombo.setModel(new DefaultComboBoxModel<>(vehicles.toArray(new Vehicle[0])));
        updateFieldsFromSelectedVehicle();
        mapPanel.repaint();
    }

    private void updateVehiclePositionsFromApiVehicles(String json) {
        // Essayer d'abord le format simplifié, puis fallback vers l'ancien format
        if (json.contains("\"vehicleId\":") && json.contains("\"lat\":") && json.contains("\"lon\":")) {
            // Format simplifié :
            // [{"vehicleId":1,"name":"FPT-CONF","lat":45.74,"lon":4.819}]
            updateVehiclePositionsFromSimplifiedFormat(json);
        } else {
            // Format complexe original
            updateVehiclePositionsFromComplexFormat(json);
        }
    }

    private void updateVehiclePositionsFromSimplifiedFormat(String json) {
        System.out.println("Utilisation du format API simplifié");

        try {
            // Rechercher les véhicules avec vehicleId 1 et 2
            if (json.contains("\"vehicleId\":1") && vehicles.size() > 0) {
                String vehicule1Part = extractVehicleSection(json, "\"vehicleId\":1");
                if (vehicule1Part != null) {
                    double lat = extractDoubleValue(vehicule1Part, "\"lat\":");
                    double lon = extractDoubleValue(vehicule1Part, "\"lon\":");
                    String name = extractStringValue(vehicule1Part, "\"name\":");

                    if (lat != 0.0 && lon != 0.0) {
                        vehicles.get(0).setPosition(lon, lat);
                        System.out.println("TRUCK-1 repositionné (format simplifié) à : " + lon + ", " + lat);
                        System.out.println("Nom depuis API: " + name);
                    }
                }
            }

            if (json.contains("\"vehicleId\":2") && vehicles.size() > 1) {
                String vehicule2Part = extractVehicleSection(json, "\"vehicleId\":2");
                if (vehicule2Part != null) {
                    double lat = extractDoubleValue(vehicule2Part, "\"lat\":");
                    double lon = extractDoubleValue(vehicule2Part, "\"lon\":");
                    String name = extractStringValue(vehicule2Part, "\"name\":");

                    if (lat != 0.0 && lon != 0.0) {
                        vehicles.get(1).setPosition(lon, lat);
                        System.out.println("TRUCK-2 repositionné (format simplifié) à : " + lon + ", " + lat);
                        System.out.println("Nom depuis API: " + name);
                    }
                }
            }

            // Mettre à jour l'affichage
            vehicleCombo.setModel(new DefaultComboBoxModel<>(vehicles.toArray(new Vehicle[0])));
            updateFieldsFromSelectedVehicle();
            mapPanel.repaint();

        } catch (Exception e) {
            System.err.println("Erreur parsing format simplifié : " + e.getMessage());
        }
    }

    private void updateVehiclePositionsFromComplexFormat(String json) {
        System.out.println("Utilisation du format API complexe (fallback)");

        try {
            // Approche directe : chercher les coordonnées dans tout le JSON
            // Véhicule 1
            if (vehicles.size() > 0) {
                double lat1 = findLatitudeForVehicleId(json, 1);
                double lon1 = findLongitudeForVehicleId(json, 1);

                if (lat1 != 0.0 && lon1 != 0.0) {
                    vehicles.get(0).setPosition(lon1, lat1);
                    System.out.println("TRUCK-1 repositionné (parsing direct) à : " + lon1 + ", " + lat1);
                } else {
                    System.out.println("TRUCK-1 - Coordonnées non trouvées (lat:" + lat1 + ", lon:" + lon1 + ")");
                }
            }

            // Véhicule 2
            if (vehicles.size() > 1) {
                double lat2 = findLatitudeForVehicleId(json, 2);
                double lon2 = findLongitudeForVehicleId(json, 2);

                if (lat2 != 0.0 && lon2 != 0.0) {
                    vehicles.get(1).setPosition(lon2, lat2);
                    System.out.println("TRUCK-2 repositionné (parsing direct) à : " + lon2 + ", " + lat2);
                } else {
                    System.out.println("TRUCK-2 - Coordonnées non trouvées (lat:" + lat2 + ", lon:" + lon2 + ")");
                }
            }

            // Mettre à jour l'affichage
            vehicleCombo.setModel(new DefaultComboBoxModel<>(vehicles.toArray(new Vehicle[0])));
            updateFieldsFromSelectedVehicle();
            mapPanel.repaint();

        } catch (Exception e) {
            System.err.println("Erreur parsing véhicules depuis API : " + e.getMessage());
        }
    }

    private double findLatitudeForVehicleId(String json, int vehicleId) {
        try {
            // Chercher le pattern "id":vehicleId puis la première "latitude" qui suit
            String pattern = "\"id\":" + vehicleId;
            int startIndex = json.indexOf(pattern);
            if (startIndex == -1) {
                return 0.0;
            }

            // Chercher la latitude dans les 500 caractères suivants
            String section = json.substring(startIndex, Math.min(startIndex + 500, json.length()));
            return extractDoubleValue(section, "\"latitude\":");
        } catch (Exception e) {
            System.err.println("Erreur recherche latitude pour véhicule " + vehicleId + ": " + e.getMessage());
            return 0.0;
        }
    }

    private double findLongitudeForVehicleId(String json, int vehicleId) {
        try {
            // Chercher le pattern "id":vehicleId puis la première "longitude" qui suit
            String pattern = "\"id\":" + vehicleId;
            int startIndex = json.indexOf(pattern);
            if (startIndex == -1) {
                return 0.0;
            }

            // Chercher la longitude dans les 500 caractères suivants
            String section = json.substring(startIndex, Math.min(startIndex + 500, json.length()));
            return extractDoubleValue(section, "\"longitude\":");
        } catch (Exception e) {
            System.err.println("Erreur recherche longitude pour véhicule " + vehicleId + ": " + e.getMessage());
            return 0.0;
        }
    }

    private double[] extractCoordinatesFromVehicle(String section) {
        try {
            // Extraire les coordonnées directement du véhicule (pas de lastPosition)
            if (section.contains("\"latitude\":") && section.contains("\"longitude\":")) {
                double latitude = extractDoubleValue(section, "\"latitude\":");
                double longitude = extractDoubleValue(section, "\"longitude\":");

                System.out.println("DEBUG: Coordonnées extraites - lat: " + latitude + ", lon: " + longitude);

                if (latitude != 0.0 && longitude != 0.0) {
                    return new double[] { longitude, latitude };
                } else {
                    System.out.println("DEBUG: Coordonnées nulles ou zéro");
                }
            } else {
                System.out.println("DEBUG: Pas de latitude/longitude trouvées dans: "
                        + section.substring(0, Math.min(100, section.length())));
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction coordonnées du véhicule : " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }

    private double[] extractCoordinatesFromLastPosition(String section) {
        try {
            // Chercher dans la section lastPosition
            if (section.contains("\"lastPosition\":{") && section.contains("\"latitude\":")
                    && section.contains("\"longitude\":")) {
                String positionPart = section.split("\"lastPosition\":\\{")[1];
                return extractCoordinates(positionPart);
            } else if (section.contains("\"lastPosition\":null")) {
                System.out.println("Pas de position enregistrée pour ce véhicule");
                return null;
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction coordonnées de lastPosition : " + e.getMessage());
        }
        return null;
    }

    private String extractVehicleSection(String json, String vehicleIdPattern) {
        try {
            String[] parts = json.split(vehicleIdPattern);
            if (parts.length > 1) {
                // Trouver la fin de cette section véhicule (jusqu'au prochain véhicule ou fin)
                String section = parts[1];
                int endIndex = section.indexOf("},{\"vehicule\":");
                if (endIndex > 0) {
                    section = section.substring(0, endIndex);
                }
                return section;
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction section véhicule : " + e.getMessage());
        }
        return null;
    }

    private double[] extractCoordinatesFromVehicleSection(String section) {
        try {
            // Chercher dans la section lastPosition
            if (section.contains("\"lastPosition\":{") && section.contains("\"latitude\":")
                    && section.contains("\"longitude\":")) {
                String positionPart = section.split("\"lastPosition\":\\{")[1];
                return extractCoordinates(positionPart);
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction coordonnées de section véhicule : " + e.getMessage());
        }
        return null;
    }

    private double[] extractCoordinates(String jsonPart) {
        try {
            // Extraire latitude et longitude du JSON
            String latStr = jsonPart.split("\"latitude\":")[1].split(",")[0].trim();
            String lonStr = jsonPart.split("\"longitude\":")[1].split(",")[0].trim();

            double latitude = Double.parseDouble(latStr);
            double longitude = Double.parseDouble(lonStr);

            return new double[] { longitude, latitude };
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
        // Supporte 2 formats :
        // 1) API "complexe" : [{"id":7,"typeIncident":{"nom":"..."},
        // "latitude":..,"longitude":..,"gravite":..,"statut":"..."}]
        // 2) API "java-simul" :
        // [{"incidentId":1,"type":"building_fire","lat":45.764,"lon":4.8357,"gravity":1,"status":"NEW"}]

        try {
            mapPanel.clearIncidents();

            System.out.println("🔍 DEBUG: Parsing incidents JSON: "
                    + json.substring(0, Math.min(200, json.length())) + "...");

            boolean isSimulFormat = json.contains("\"incidentId\"") || json.contains("\"lat\"")
                    || json.contains("\"lon\"");

            String[] incidentParts = json.split("\\},\\{");

            int added = 0;
            for (String incidentPart : incidentParts) {
                incidentPart = incidentPart.replace("[{", "").replace("}]", "").replace("{", "").replace("}", "");

                try {
                    int id;
                    double latitude;
                    double longitude;
                    int gravite;
                    String statut;
                    String description;
                    String typeNom;

                    if (isSimulFormat) {
                        // Format simul
                        id = extractIntValue(incidentPart, "\"incidentId\":");
                        latitude = extractDoubleValue(incidentPart, "\"lat\":");
                        longitude = extractDoubleValue(incidentPart, "\"lon\":");
                        gravite = extractIntValue(incidentPart, "\"gravity\":");
                        if (gravite == 0) {
                            gravite = extractIntValue(incidentPart, "\"severity\":");
                        }
                        statut = extractStringValue(incidentPart, "\"status\":");
                        typeNom = extractStringValue(incidentPart, "\"type\":");
                        description = ""; // pas fourni dans ce format

                    } else {
                        // Format API complet
                        id = extractIntValue(incidentPart, "\"id\":");
                        latitude = extractDoubleValue(incidentPart, "\"latitude\":");
                        longitude = extractDoubleValue(incidentPart, "\"longitude\":");
                        gravite = extractIntValue(incidentPart, "\"gravite\":");
                        statut = extractStringValue(incidentPart, "\"statut\":");
                        description = extractStringValue(incidentPart, "\"description\":");

                        typeNom = "INCIDENT";
                        if (incidentPart.contains("\"typeIncident\"") && incidentPart.contains("\"nom\":")) {
                            typeNom = extractStringValue(incidentPart, "\"nom\":");
                        }
                    }

                    if (id == 0) {
                        System.out.println("❌ Incident ignoré: id=0 (part=" + incidentPart + ")");
                        continue;
                    }

                    System.out.println("🔍 DEBUG: Incident #" + id + " - lat:" + latitude + ", lon:" + longitude
                            + ", gravité:" + gravite + ", statut:" + statut + ", type:" + typeNom);

                    // 🔧 FIX: Si gravité == 0, appliquer une gravité par défaut de 3 (gravité
                    // moyenne)
                    if (gravite == 0) {
                        System.out.println(
                                "⚠️ Incident #" + id + " - gravité=0 détectée, application gravité par défaut=3");
                        gravite = 3;
                    }

                    // Validation (coordonnées valides uniquement)
                    if (latitude != 0.0 && longitude != 0.0) {
                        fr.cpe.sdmis.sim.model.Incident incident = new fr.cpe.sdmis.sim.model.Incident(
                                id,
                                (typeNom == null || typeNom.isEmpty()) ? "INCIDENT" : typeNom,
                                new fr.cpe.sdmis.sim.model.GeoPoint(longitude, latitude),
                                gravite,
                                (statut == null || statut.isEmpty()) ? "NEW" : statut,
                                (description == null) ? "" : description);

                        mapPanel.addIncident(incident);
                        added++;

                        String statusEmoji = "TRAITE".equalsIgnoreCase(statut) || "TERMINE".equalsIgnoreCase(statut)
                                ? "✓"
                                : "🚨";
                        System.out.println("✅ " + statusEmoji + " Incident #" + id + " chargé : " + typeNom + " à ("
                                + longitude + ", " + latitude + ") gravité " + gravite + " statut " + statut);
                    } else {
                        System.out.println("❌ Incident #" + id + " ignoré - coordonnées invalides : ("
                                + longitude + ", " + latitude + ")");
                    }

                } catch (Exception ex) {
                    System.err.println("Erreur chargement incident individuel : " + ex.getMessage());
                    ex.printStackTrace();
                }
            }

            System.out.println("🎉 Chargement incidents terminé - " + added + " incidents ajoutés / "
                    + mapPanel.getIncidents().size() + " incidents sur la carte");

            mapPanel.repaint();

            // Mettre à jour la liste déroulante des incidents existants
            loadActiveIncidentsIntoCombo(json);

        } catch (Exception e) {
            System.err.println("Erreur générale chargement incidents : " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Extrait la latitude/longitude du véhicule (pas celle de la caserne) Prend
     * la première occurrence qui n'est pas dans l'objet caserne
     */
    private double extractVehicleDoubleValue(String json, String key) {
        try {
            // Chercher toutes les occurrences du key
            String[] parts = json.split(key);

            for (int i = 1; i < parts.length; i++) {
                String beforeKey = parts[i - 1];

                // Vérifier si cette occurrence n'est pas dans l'objet caserne
                // Si le texte avant le key ne contient pas "caserne" récemment, c'est
                // probablement la position du véhicule
                if (!beforeKey.toLowerCase().contains("caserne")
                        || beforeKey.toLowerCase().lastIndexOf("caserne") < beforeKey.length() - 100) {

                    String valueStr = parts[i].split(",")[0].split("}")[0].trim();
                    // Nettoyer la valeur (supprimer les espaces, guillemets, etc.)
                    valueStr = valueStr.replaceAll("[^0-9.-]", "");

                    System.out.println(
                            "DEBUG VEHICLE: Extraction " + key + " -> '" + valueStr + "' (véhicule, pas caserne)");

                    if (!valueStr.isEmpty()) {
                        return Double.parseDouble(valueStr);
                    }
                }
            }

            // Fallback : utiliser la méthode normale si pas trouvé
            System.out.println("DEBUG VEHICLE: Fallback vers méthode normale pour " + key);
            return extractDoubleValue(json, key);

        } catch (Exception e) {
            System.err.println("Erreur extraction double véhicule pour " + key + " : " + e.getMessage());
            return extractDoubleValue(json, key); // Fallback
        }
    }

    /**
     * Extrait une valeur depuis l'objet lastPosition
     */
    private double extractFromLastPosition(String json, String key) {
        try {
            // Trouver l'objet lastPosition
            int lastPosStart = json.indexOf("\"lastPosition\":");
            if (lastPosStart == -1) {
                return 0.0;
            }

            // Trouver la fin de l'objet lastPosition
            int braceCount = 0;
            int searchStart = json.indexOf("{", lastPosStart);
            if (searchStart == -1) {
                return 0.0;
            }

            int lastPosEnd = searchStart;
            for (int i = searchStart; i < json.length(); i++) {
                if (json.charAt(i) == '{') {
                    braceCount++;
                }
                if (json.charAt(i) == '}') {
                    braceCount--;
                }
                if (braceCount == 0) {
                    lastPosEnd = i;
                    break;
                }
            }

            // Extraire seulement la partie lastPosition
            String lastPosJson = json.substring(searchStart, lastPosEnd + 1);
            System.out.println("DEBUG LASTPOS: " + lastPosJson);

            // Extraire la valeur depuis cette partie
            return extractDoubleValue(lastPosJson, key);

        } catch (Exception e) {
            System.err.println("Erreur extraction depuis lastPosition pour " + key + " : " + e.getMessage());
            return 0.0;
        }
    }

    private double extractDoubleValue(String json, String key) {
        try {
            String[] parts = json.split(key);
            if (parts.length > 1) {
                String valueStr = parts[1].split(",")[0].split("}")[0].trim();
                // Nettoyer la valeur (supprimer les espaces, guillemets, etc.)
                valueStr = valueStr.replaceAll("[^0-9.-]", "");

                System.out.println("DEBUG: Extraction " + key + " -> '" + valueStr + "'");

                if (!valueStr.isEmpty()) {
                    return Double.parseDouble(valueStr);
                }
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction double pour " + key + " : " + e.getMessage());
        }
        return 0.0;
    }

    private int extractIntValue(String json, String key) {
        try {
            String[] parts = json.split(key);
            if (parts.length > 1) {
                String value = parts[1].split(",")[0].trim();
                // Remove potential quotes or non-digit characters
                value = value.replaceAll("[^0-9-]", "");
                if (!value.isEmpty()) {
                    return Integer.parseInt(value);
                }
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction int pour " + key + " : " + e.getMessage());
        }
        return 0;
    }

    private String extractStringValue(String json, String key) {
        try {
            String[] parts = json.split(key + "\"");
            if (parts.length > 1) {
                String value = parts[1].split("\"")[0];
                return value;
            }
        } catch (Exception e) {
            System.err.println("Erreur extraction string pour " + key + " : " + e.getMessage());
        }
        return "";
    }

    private void initializeUI() {
        setLayout(new BorderLayout(0, 0));
        setBackground(BACKGROUND_COLOR);

        // Panel principal avec la carte
        add(mapPanel.getComponent(), BorderLayout.CENTER);

        mapPanel.getComponent().addMouseListener(new MouseAdapter() {
            @Override
            public void mouseClicked(MouseEvent e) {
                // Clic Gauche (BUTTON1) uniquement
                if (e.getButton() == MouseEvent.BUTTON1) {
                    showMapContextMenu(e.getX(), e.getY());
                }
            }
        });

        // --- MENU DE DROITE AVEC SCROLLBAR FINE ---
        // 1. Créer le panneau d'onglets (NE PAS L'AJOUTER ENCORE)
        JTabbedPane tabbedPane = createTabbedControlPanel();
        tabbedPane.setBackground(Color.WHITE);

        // 2. L'envelopper dans un JScrollPane
        JScrollPane scrollPane = new JScrollPane(tabbedPane);
        scrollPane.setBorder(null); // Pas de bordure
        scrollPane.setHorizontalScrollBarPolicy(JScrollPane.HORIZONTAL_SCROLLBAR_NEVER); // Pas de scroll horizontal
        scrollPane.getVerticalScrollBar().setUnitIncrement(16); // Scroll fluide

        // On force la largeur de la barre verticale à 10 pixels
        scrollPane.getVerticalScrollBar().setPreferredSize(new Dimension(10, 0));
        // -----------------------------------------

        // 3. Définir la largeur totale du menu
        scrollPane.setPreferredSize(new Dimension(500, 0));

        // 4. Ajouter UNIQUEMENT le ScrollPane à la fenêtre
        add(scrollPane, BorderLayout.EAST);

        // Barre de statut en bas
        JPanel statusPanel = createModernStatusBar();
        add(statusPanel, BorderLayout.SOUTH);
    }

    /**
     * Affiche un menu contextuel intelligent à l'endroit du clic
     */
    private void showMapContextMenu(int x, int y) {
        // 1. Convertir le clic écran en GPS
        GeoPoint clickedPos = mapPanel.getPositionAt(x, y);
        double lon = clickedPos.getLongitude();
        double lat = clickedPos.getLatitude();

        // 2. Créer le menu
        JPopupMenu popup = new JPopupMenu();

        // Titre informatif (non cliquable)
        JMenuItem titleItem = new JMenuItem(String.format("%.5f, %.5f", lon, lat));
        titleItem.setEnabled(false);
        titleItem.setBackground(new Color(240, 240, 240));
        popup.add(titleItem);
        popup.addSeparator();

        // --- ACTION 1 : PRÉPARER INCIDENT ---
        JMenuItem createIncidentItem = new JMenuItem("Préparer un incident ici");
        createIncidentItem.addActionListener(e -> {
            // Remplir les champs de création d'incident
            incidentLonField.setText(String.format("%.6f", lon));
            incidentLatField.setText(String.format("%.6f", lat));

            // Sélectionner l'onglet "Incidents" (Index 1)
            JScrollPane scrollPane = (JScrollPane) ((BorderLayout) getLayout()).getLayoutComponent(BorderLayout.EAST);
            if (scrollPane != null) {
                JTabbedPane tabs = (JTabbedPane) scrollPane.getViewport().getView();
                tabs.setSelectedIndex(1);
            }

            statusLabel.setText("Coordonnées copiées pour nouvel incident");
        });
        popup.add(createIncidentItem);

        // --- ACTION 2 : DÉPLACER VÉHICULE (SIMULATION) ---
        Vehicle selectedV = (Vehicle) vehicleCombo.getSelectedItem();
        if (selectedV != null) {
            popup.addSeparator();

            JMenuItem moveItem = new JMenuItem("Conduire " + selectedV.getNomRadio() + " ici");
            moveItem.addActionListener(e -> {
                // On met à jour les champs
                longitudeField.setText(String.format("%.6f", lon));
                latitudeField.setText(String.format("%.6f", lat));

                // Si on a un lien Microbit/Simu actif, on simule le trajet
                // Sinon on téléporte
                int result = JOptionPane.showConfirmDialog(this,
                        "Simuler le déplacement (Oui) ou Téléporter (Non) ?",
                        "Déplacement", JOptionPane.YES_NO_OPTION);

                if (result == JOptionPane.YES_OPTION) {
                    // TODO: Idéalement appeler une méthode 'driveTo' dans VehicleSimulation
                    // Pour l'instant on téléporte car la logique 'driveTo' simple manque
                    selectedV.setPosition(lon, lat);
                    mapPanel.repaint();
                    statusLabel.setText(selectedV.getNomRadio() + " déplacé.");
                } else {
                    selectedV.setPosition(lon, lat);
                    mapPanel.repaint();
                }
            });
            popup.add(moveItem);
        }

        // --- ACTION 3 : RECHERCHE ---
        popup.addSeparator();
        JMenuItem findNearestItem = new JMenuItem("Trouver véhicule le plus proche");
        findNearestItem.addActionListener(e -> {
            // On utilise la logique existante en remplissant les champs temporairement
            incidentLonField.setText(String.format("%.6f", lon));
            incidentLatField.setText(String.format("%.6f", lat));

            // Appeler la méthode de recherche (nécessite d'adapter l'ActionEvent ou
            // d'extraire la logique)
            // Ici on refait la logique simplifiée :
            Vehicle nearest = findNearestVehicleToLocation(lon, lat);
            if (nearest != null) {
                mapPanel.centerOnVehicle(nearest);
                vehicleCombo.setSelectedItem(nearest);
                JOptionPane.showMessageDialog(this,
                        "Le véhicule le plus proche de ce point est " + nearest.getNomRadio());
            }
        });
        popup.add(findNearestItem);

        // Afficher le menu
        popup.show(mapPanel.getComponent(), x, y);
    }

    private JTabbedPane createTabbedControlPanel() {
        JTabbedPane tabbedPane = new JTabbedPane();
        tabbedPane.setFont(new Font("Segoe UI", Font.PLAIN, 12));

        // Onglet Véhicules
        JPanel vehiclePanel = createVehicleTab();
        tabbedPane.addTab("🚛 Véhicules", vehiclePanel);

        // Onglet Incidents
        JPanel incidentPanel = createIncidentTab();
        tabbedPane.addTab("🚨 Incidents", incidentPanel);

        // Onglet Gestion
        JPanel managementPanel = createManagementTab();
        tabbedPane.addTab("⚙️ Gestion", managementPanel);

        return tabbedPane;
    }

    private JPanel createModernStatusBar() {
        JPanel statusPanel = new JPanel(new BorderLayout());
        statusPanel.setBackground(Color.WHITE);
        statusPanel.setBorder(BorderFactory.createMatteBorder(1, 0, 0, 0, BORDER_COLOR));
        statusPanel.setPreferredSize(new Dimension(0, 35));

        JPanel leftPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 7));
        leftPanel.setBackground(Color.WHITE);
        leftPanel.add(statusLabel);
        statusLabel.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        statusLabel.setForeground(TEXT_COLOR);

        statusPanel.add(leftPanel, BorderLayout.WEST);

        return statusPanel;
    }

    private JPanel createVehicleTab() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        // Section sélection véhicule
        panel.add(createModernVehicleSelectionPanel());
        panel.add(Box.createVerticalStrut(15));

        // Section détails du véhicule (NOUVEAU)
        panel.add(createVehicleDetailsPanel());
        panel.add(Box.createVerticalStrut(15));

        // Section coordonnées
        panel.add(createModernCoordinatesPanel());
        panel.add(Box.createVerticalStrut(15));

        // Section actions véhicule
        panel.add(createModernVehicleActionsPanel());
        panel.add(Box.createVerticalGlue());

        return panel;
    }

    /**
     * Crée le panneau de détails du véhicule sélectionné
     */
    private JPanel createVehicleDetailsPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(new Color(245, 245, 245));
        panel.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(BORDER_COLOR, 1),
                BorderFactory.createEmptyBorder(15, 15, 15, 15)));
        panel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.setMaximumSize(new Dimension(Integer.MAX_VALUE, 300));

        JLabel titleLabel = new JLabel("🚛 Détails du véhicule");
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 14));
        titleLabel.setForeground(TEXT_COLOR);
        titleLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(titleLabel);
        panel.add(Box.createVerticalStrut(15));

        // Créer un panneau avec deux colonnes
        JPanel detailsGrid = new JPanel(new GridLayout(0, 2, 10, 8));
        detailsGrid.setBackground(new Color(245, 245, 245));

        // Colonne gauche - Informations générales
        JPanel leftColumn = new JPanel();
        leftColumn.setLayout(new BoxLayout(leftColumn, BoxLayout.Y_AXIS));
        leftColumn.setBackground(new Color(245, 245, 245));

        // Labels pour les informations générales
        vehicleImmatriculationLabel = createDetailLabel("Immatriculation: -");
        vehicleNomRadioLabel = createDetailLabel("Nom radio: -");
        vehicleStatutLabel = createDetailLabel("Statut: -");
        vehicleDisponibiliteLabel = createDetailLabel("Disponibilité: -");
        vehicleCaserneLabel = createDetailLabel("Caserne: -");
        vehicleTypeLabel = createDetailLabel("Type: -");

        leftColumn.add(vehicleImmatriculationLabel);
        leftColumn.add(vehicleNomRadioLabel);
        leftColumn.add(vehicleStatutLabel);
        leftColumn.add(vehicleDisponibiliteLabel);
        leftColumn.add(vehicleCaserneLabel);
        leftColumn.add(vehicleTypeLabel);

        // Colonne droite - Caractéristiques techniques
        JPanel rightColumn = new JPanel();
        rightColumn.setLayout(new BoxLayout(rightColumn, BoxLayout.Y_AXIS));
        rightColumn.setBackground(new Color(245, 245, 245));

        // Labels pour les caractéristiques techniques
        vehicleCapaciteEauLabel = createDetailLabel("Capacité eau: -");
        vehicleEchelleLabel = createDetailLabel("Échelle: -");
        vehicleMedicaliseLabel = createDetailLabel("Médicalisé: -");
        vehiclePlacesLabel = createDetailLabel("Places assises: -");
        vehicleHauteurLabel = createDetailLabel("Hauteur: -");
        vehiclePoidsLabel = createDetailLabel("Poids: -");

        rightColumn.add(vehicleCapaciteEauLabel);
        rightColumn.add(vehicleEchelleLabel);
        rightColumn.add(vehicleMedicaliseLabel);
        rightColumn.add(vehiclePlacesLabel);
        rightColumn.add(vehicleHauteurLabel);
        rightColumn.add(vehiclePoidsLabel);

        // Ajouter les colonnes au panneau principal
        detailsGrid.add(leftColumn);
        detailsGrid.add(rightColumn);

        panel.add(detailsGrid);

        // Stocker la référence au panneau
        vehicleDetailsPanel = panel;

        // Initialement masqué
        panel.setVisible(false);

        return panel;
    }

    /**
     * Crée un label de détail avec le style approprié
     */
    private JLabel createDetailLabel(String text) {
        JLabel label = new JLabel(text);
        label.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        label.setForeground(SECONDARY_COLOR);
        label.setAlignmentX(Component.LEFT_ALIGNMENT);
        return label;
    }

    private JPanel createIncidentTab() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        // Section création d'incident
        panel.add(createModernNewIncidentPanel());
        panel.add(Box.createVerticalGlue());

        return panel;
    }

    private JPanel createManagementTab() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        // Section gestion des incidents
        panel.add(createModernManageIncidentPanel());
        panel.add(Box.createVerticalGlue());

        return panel;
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

    // Méthodes helper pour créer des boutons stylisés
    private JButton createStyledButton(String text, Color bgColor, Color fgColor) {
        JButton button = new JButton(text);
        button.setBackground(bgColor);
        button.setForeground(fgColor);
        button.setFocusPainted(false);
        button.setBorderPainted(false);
        button.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        button.setCursor(new Cursor(Cursor.HAND_CURSOR));
        button.setPreferredSize(new Dimension(0, 35));
        button.setMaximumSize(new Dimension(Integer.MAX_VALUE, 35));
        return button;
    }

    private JButton createPrimaryButton(String text) {
        return createStyledButton(text, PRIMARY_COLOR, Color.WHITE);
    }

    private JButton createSecondaryButton(String text) {
        return createStyledButton(text, new Color(245, 245, 245), TEXT_COLOR);
    }

    private JButton createSuccessButton(String text) {
        return createStyledButton(text, SUCCESS_COLOR, Color.WHITE);
    }

    private JButton createDangerButton(String text) {
        return createStyledButton(text, DANGER_COLOR, Color.WHITE);
    }

    private JButton createWarningButton(String text) {
        return createStyledButton(text, ACCENT_COLOR, Color.WHITE);
    }

    private JPanel createModernVehicleSelectionPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createMatteBorder(0, 0, 1, 0, BORDER_COLOR),
                BorderFactory.createEmptyBorder(0, 0, 15, 0)));

        JLabel titleLabel = new JLabel("Sélection du véhicule");
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 14));
        titleLabel.setForeground(TEXT_COLOR);
        titleLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(titleLabel);
        panel.add(Box.createVerticalStrut(10));

        vehicleCombo.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        vehicleCombo.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        vehicleCombo.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(vehicleCombo);

        return panel;
    }

    private JPanel createVehicleSelectionPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Véhicule"));

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.anchor = GridBagConstraints.WEST;

        gbc.gridx = 0;
        gbc.gridy = 0;
        panel.add(new JLabel("Sélection:"), gbc);

        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        vehicleCombo.setPreferredSize(new Dimension(150, 25));
        panel.add(vehicleCombo, gbc);

        return panel;
    }

    private JPanel createModernCoordinatesPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createMatteBorder(0, 0, 1, 0, BORDER_COLOR),
                BorderFactory.createEmptyBorder(0, 0, 15, 0)));

        JLabel titleLabel = new JLabel("Position GPS");
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 14));
        titleLabel.setForeground(TEXT_COLOR);
        titleLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(titleLabel);
        panel.add(Box.createVerticalStrut(10));

        // Longitude
        JLabel lonLabel = new JLabel("Longitude");
        lonLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        lonLabel.setForeground(SECONDARY_COLOR);
        lonLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(lonLabel);
        panel.add(Box.createVerticalStrut(3));

        longitudeField.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        longitudeField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        longitudeField.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(longitudeField);
        panel.add(Box.createVerticalStrut(10));

        // Latitude
        JLabel latLabel = new JLabel("Latitude");
        latLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        latLabel.setForeground(SECONDARY_COLOR);
        latLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(latLabel);
        panel.add(Box.createVerticalStrut(3));

        latitudeField.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        latitudeField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        latitudeField.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(latitudeField);

        return panel;
    }

    private JPanel createModernVehicleActionsPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);

        JLabel titleLabel = new JLabel("Actions");
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 14));
        titleLabel.setForeground(TEXT_COLOR);
        titleLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(titleLabel);
        panel.add(Box.createVerticalStrut(10));

        JButton updateBtn = createPrimaryButton("Mettre à jour position");
        updateBtn.addActionListener(this::updateVehiclePosition);
        panel.add(updateBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton testMoveBtn = createSecondaryButton("Test déplacement");
        testMoveBtn.addActionListener(this::testVehicleMovement);
        panel.add(testMoveBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton centerBtn = createSecondaryButton("Centrer sur véhicule");
        centerBtn.addActionListener(e -> {
            Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
            if (selected != null) {
                mapPanel.centerOnVehicle(selected);
            }
        });
        panel.add(centerBtn);
        // panel.add(Box.createVerticalStrut(15));

        // panel.add(Box.createVerticalStrut(8));
        // Couleur bleue iOS (0, 122, 255)
        JButton openTabletBtn = createStyledButton("Interface Tablette Embarquée", new Color(0, 122, 255), Color.WHITE);

        // Action : Ouvrir la popup
        openTabletBtn.addActionListener(e -> {
            Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
            if (selected != null) {
                fr.cpe.sdmis.sim.rabbitmq.RabbitMQPublisher localPublisher = new fr.cpe.sdmis.sim.rabbitmq.RabbitMQPublisher();
                VehicleOnBoardTablet tablet = new VehicleOnBoardTablet(this, selected, localPublisher);
                tablet.setVisible(true);
            }
        });

        panel.add(openTabletBtn);

        // Ajouter un petit espace avant le bouton
        panel.add(Box.createVerticalStrut(20));
        panel.add(openTabletBtn);

        // Section simulation
        JLabel simulationLabel = new JLabel("🎬 Simulation");
        simulationLabel.setFont(new Font("Segoe UI", Font.BOLD, 12));
        simulationLabel.setForeground(ACCENT_COLOR);
        simulationLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(simulationLabel);
        panel.add(Box.createVerticalStrut(8));

        JButton simulationBtn = createWarningButton("🚛 Simulation 1 min");
        simulationBtn.addActionListener(this::startVehicleSimulation);
        panel.add(simulationBtn);

        return panel;
    }

    private JPanel createCoordinatesPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Coordonnées GPS"));

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.anchor = GridBagConstraints.WEST;

        // Longitude
        gbc.gridx = 0;
        gbc.gridy = 0;
        panel.add(new JLabel("Longitude:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(longitudeField, gbc);

        // Latitude
        gbc.gridx = 0;
        gbc.gridy = 1;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Latitude:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(latitudeField, gbc);

        // Info
        gbc.gridx = 0;
        gbc.gridy = 2;
        gbc.gridwidth = 2;
        JLabel infoLabel = new JLabel("<html><small>Format: degrés décimaux<br>Ex: 4.8357, 45.7640</small></html>");
        infoLabel.setForeground(Color.GRAY);
        panel.add(infoLabel, gbc);

        return panel;
    }

    private JPanel createActionsPanel() {
        JPanel panel = new JPanel(new GridLayout(5, 1, 5, 5));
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

        JButton testMoveBtn = new JButton("Test déplacement");
        testMoveBtn.setBackground(new Color(255, 152, 0));
        testMoveBtn.setForeground(Color.WHITE);
        testMoveBtn.setFocusPainted(false);

        JButton releaseBtn = new JButton("Libérer véhicule");
        releaseBtn.setBackground(new Color(244, 67, 54));
        releaseBtn.setForeground(Color.WHITE);
        releaseBtn.setFocusPainted(false);

        panel.add(updateBtn);
        panel.add(centerBtn);
        panel.add(followBtn);
        panel.add(testMoveBtn);
        panel.add(releaseBtn);

        // Actions
        updateBtn.addActionListener(this::updateVehiclePosition);
        centerBtn.addActionListener(e -> mapPanel.centerOnAllVehicles());
        followBtn.addActionListener(e -> {
            Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
            if (selected != null) {
                mapPanel.centerOnVehicle(selected);
            }
        });
        testMoveBtn.addActionListener(this::testVehicleMovement);
        releaseBtn.addActionListener(this::releaseVehicleFromIncident);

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

    private JPanel createModernNewIncidentPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);

        JLabel titleLabel = new JLabel("Créer un incident");
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 14));
        titleLabel.setForeground(TEXT_COLOR);
        titleLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(titleLabel);
        panel.add(Box.createVerticalStrut(15));

        // Type d'incident
        JLabel typeLabel = new JLabel("Type d'incident");
        typeLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        typeLabel.setForeground(SECONDARY_COLOR);
        typeLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(typeLabel);
        panel.add(Box.createVerticalStrut(3));

        typeIncidentCombo.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        typeIncidentCombo.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        typeIncidentCombo.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(typeIncidentCombo);
        panel.add(Box.createVerticalStrut(10));

        // Longitude
        JLabel lonLabel = new JLabel("Longitude");
        lonLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        lonLabel.setForeground(SECONDARY_COLOR);
        lonLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(lonLabel);
        panel.add(Box.createVerticalStrut(3));

        incidentLonField.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        incidentLonField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        incidentLonField.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(incidentLonField);
        panel.add(Box.createVerticalStrut(10));

        // Latitude
        JLabel latLabel = new JLabel("Latitude");
        latLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        latLabel.setForeground(SECONDARY_COLOR);
        latLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(latLabel);
        panel.add(Box.createVerticalStrut(3));

        incidentLatField.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        incidentLatField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        incidentLatField.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(incidentLatField);
        panel.add(Box.createVerticalStrut(10));

        // Gravité
        JLabel graviteLabel = new JLabel("Gravité (1-5)");
        graviteLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        graviteLabel.setForeground(SECONDARY_COLOR);
        graviteLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(graviteLabel);
        panel.add(Box.createVerticalStrut(3));

        graviteCombo.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        graviteCombo.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        graviteCombo.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(graviteCombo);
        panel.add(Box.createVerticalStrut(15));

        // Bouton de création
        JButton createIncidentBtn = createDangerButton("🚨 Créer l'incident");
        createIncidentBtn.addActionListener(this::createIncident);
        panel.add(createIncidentBtn);

        return panel;
    }

    private JPanel createNewIncidentPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Nouveau Incident"));

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(3, 3, 3, 3);
        gbc.anchor = GridBagConstraints.WEST;

        // Longitude incident
        gbc.gridx = 0;
        gbc.gridy = 0;
        panel.add(new JLabel("Longitude:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(incidentLonField, gbc);

        // Latitude incident
        gbc.gridx = 0;
        gbc.gridy = 1;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Latitude:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(incidentLatField, gbc);

        // Type d'incident
        gbc.gridx = 0;
        gbc.gridy = 2;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Type:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(typeIncidentCombo, gbc);

        // Gravité
        gbc.gridx = 0;
        gbc.gridy = 3;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Gravité:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(graviteCombo, gbc);

        // Bouton de création seulement
        JButton createIncidentBtn = new JButton("Créer Incident");
        createIncidentBtn.setBackground(new Color(244, 67, 54));
        createIncidentBtn.setForeground(Color.WHITE);
        createIncidentBtn.setFocusPainted(false);

        gbc.gridx = 0;
        gbc.gridy = 4;
        gbc.gridwidth = 2;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(createIncidentBtn, gbc);

        // Actions
        createIncidentBtn.addActionListener(this::createIncident);

        return panel;
    }

    private JPanel createModernManageIncidentPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);

        JLabel titleLabel = new JLabel("Gérer les incidents");
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 14));
        titleLabel.setForeground(TEXT_COLOR);
        titleLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(titleLabel);
        panel.add(Box.createVerticalStrut(15));

        // Sélection incident
        JLabel incidentLabel = new JLabel("Sélectionner un incident");
        incidentLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        incidentLabel.setForeground(SECONDARY_COLOR);
        incidentLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(incidentLabel);
        panel.add(Box.createVerticalStrut(3));

        existingIncidentsCombo.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        existingIncidentsCombo.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        existingIncidentsCombo.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(existingIncidentsCombo);
        panel.add(Box.createVerticalStrut(15));

        // Panneau de détails de l'incident sélectionné
        incidentDetailsPanel = createIncidentDetailsPanel();
        panel.add(incidentDetailsPanel);
        panel.add(Box.createVerticalStrut(15));

        // Nouvelle gravité
        JLabel graviteLabel = new JLabel("Nouvelle gravité");
        graviteLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        graviteLabel.setForeground(SECONDARY_COLOR);
        graviteLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(graviteLabel);
        panel.add(Box.createVerticalStrut(3));

        newGraviteCombo.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        newGraviteCombo.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        newGraviteCombo.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(newGraviteCombo);
        panel.add(Box.createVerticalStrut(15));

        // Nouvelle longitude
        JLabel newLonLabel = new JLabel("Nouvelle longitude");
        newLonLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        newLonLabel.setForeground(SECONDARY_COLOR);
        newLonLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(newLonLabel);
        panel.add(Box.createVerticalStrut(3));

        newIncidentLonField.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        newIncidentLonField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        newIncidentLonField.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(newIncidentLonField);
        panel.add(Box.createVerticalStrut(10));

        // Nouvelle latitude
        JLabel newLatLabel = new JLabel("Nouvelle latitude");
        newLatLabel.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        newLatLabel.setForeground(SECONDARY_COLOR);
        newLatLabel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(newLatLabel);
        panel.add(Box.createVerticalStrut(3));

        newIncidentLatField.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        newIncidentLatField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 30));
        newIncidentLatField.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(newIncidentLatField);
        panel.add(Box.createVerticalStrut(15));

        // Boutons d'action avec design moderne
        JButton refreshBtn = createSecondaryButton("Actualiser");
        refreshBtn.addActionListener(this::refreshIncidentsList);
        panel.add(refreshBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton clearMapBtn = createDangerButton("Vider la carte");
        clearMapBtn.addActionListener(e -> {
            mapPanel.clearIncidents();
            existingIncidentsCombo.removeAllItems();
            incidentDetailsPanel.setVisible(false);
            statusLabel.setText("Carte vidée - tous les incidents supprimés");
            statusLabel.setForeground(SUCCESS_COLOR);
        });
        panel.add(clearMapBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton centerIncidentBtn = createPrimaryButton("Centrer sur incident");
        centerIncidentBtn.addActionListener(this::centerOnSelectedIncident);
        panel.add(centerIncidentBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton sendVehicleBtn = createWarningButton("Envoyer véhicule");
        sendVehicleBtn.addActionListener(this::sendVehicleToSelectedIncident);
        panel.add(sendVehicleBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton vehicleBtn = createWarningButton("Véhicule proche");
        vehicleBtn.addActionListener(this::findNearestVehicleForSelectedIncident);
        panel.add(vehicleBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton gravityBtn = createSecondaryButton("Modifier gravité");
        gravityBtn.addActionListener(this::updateIncidentGravity);
        panel.add(gravityBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton positionBtn = createSecondaryButton("Modifier position");
        positionBtn.setBackground(new Color(156, 39, 176));
        positionBtn.addActionListener(this::updateIncidentPosition);
        panel.add(positionBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton reinforcementsBtn = createSuccessButton("Appeler renforts");
        reinforcementsBtn.addActionListener(this::callReinforcements);
        panel.add(reinforcementsBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton resolvedBtn = createPrimaryButton("Marquer traité");
        resolvedBtn.addActionListener(this::markIncidentResolved);
        panel.add(resolvedBtn);
        panel.add(Box.createVerticalStrut(8));

        JButton deleteBtn = createDangerButton("Supprimer");
        deleteBtn.addActionListener(this::deleteIncident);
        panel.add(deleteBtn);

        return panel;
    }

    private JPanel createIncidentDetailsPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(new Color(245, 245, 245));
        panel.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(BORDER_COLOR, 1),
                BorderFactory.createEmptyBorder(10, 10, 10, 10)));
        panel.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.setMaximumSize(new Dimension(Integer.MAX_VALUE, 200));

        JLabel detailsTitle = new JLabel("📋 Détails de l'incident");
        detailsTitle.setFont(new Font("Segoe UI", Font.BOLD, 12));
        detailsTitle.setForeground(TEXT_COLOR);
        detailsTitle.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(detailsTitle);
        panel.add(Box.createVerticalStrut(10));

        // Initialiser les labels de détails
        detailIdLabel = createDetailLabel("ID: -");
        detailTypeLabel = createDetailLabel("Type: -");
        detailPositionLabel = createDetailLabel("Position: -");
        detailGraviteLabel = createDetailLabel("Gravité: -");
        detailStatutLabel = createDetailLabel("Statut: -");
        detailDescriptionLabel = createDetailLabel("Description: -");

        panel.add(detailIdLabel);
        panel.add(Box.createVerticalStrut(5));
        panel.add(detailTypeLabel);
        panel.add(Box.createVerticalStrut(5));
        panel.add(detailPositionLabel);
        panel.add(Box.createVerticalStrut(5));
        panel.add(detailGraviteLabel);
        panel.add(Box.createVerticalStrut(5));
        panel.add(detailStatutLabel);
        panel.add(Box.createVerticalStrut(5));
        panel.add(detailDescriptionLabel);

        // Cacher le panneau au départ
        panel.setVisible(false);

        return panel;
    }

    private JPanel createManageIncidentPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBorder(new TitledBorder("Gestion Incidents"));

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(3, 3, 3, 3);
        gbc.anchor = GridBagConstraints.WEST;

        // Sélection incident (seulement les non traités)
        gbc.gridx = 0;
        gbc.gridy = 0;
        panel.add(new JLabel("Incident actif:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(existingIncidentsCombo, gbc);

        // Nouvelle gravité
        gbc.gridx = 0;
        gbc.gridy = 1;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Nouvelle gravité:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(newGraviteCombo, gbc);

        // Nouvelle longitude
        gbc.gridx = 0;
        gbc.gridy = 2;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Nouvelle longitude:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(newIncidentLonField, gbc);

        // Nouvelle latitude
        gbc.gridx = 0;
        gbc.gridy = 3;
        gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Nouvelle latitude:"), gbc);
        gbc.gridx = 1;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(newIncidentLatField, gbc);

        // Boutons d'action
        JPanel actionButtonPanel = new JPanel(new GridLayout(7, 1, 3, 3));

        JButton refreshIncidentsBtn = new JButton("Actualiser");
        refreshIncidentsBtn.setBackground(new Color(96, 125, 139));
        refreshIncidentsBtn.setForeground(Color.WHITE);
        refreshIncidentsBtn.setFocusPainted(false);

        JButton findNearestVehicleBtn = new JButton("Véhicule proche");
        findNearestVehicleBtn.setBackground(new Color(255, 152, 0));
        findNearestVehicleBtn.setForeground(Color.WHITE);
        findNearestVehicleBtn.setFocusPainted(false);

        JButton updateGravityBtn = new JButton("Modifier Gravité");
        updateGravityBtn.setBackground(new Color(255, 193, 7));
        updateGravityBtn.setForeground(Color.BLACK);
        updateGravityBtn.setFocusPainted(false);

        JButton updatePositionBtn = new JButton("Modifier Position");
        updatePositionBtn.setBackground(new Color(156, 39, 176));
        updatePositionBtn.setForeground(Color.WHITE);
        updatePositionBtn.setFocusPainted(false);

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
        actionButtonPanel.add(findNearestVehicleBtn);
        actionButtonPanel.add(updateGravityBtn);
        actionButtonPanel.add(updatePositionBtn);
        actionButtonPanel.add(callReinforcementsBtn);
        actionButtonPanel.add(markResolvedBtn);
        actionButtonPanel.add(deleteIncidentBtn);

        gbc.gridx = 0;
        gbc.gridy = 4;
        gbc.gridwidth = 2;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(actionButtonPanel, gbc);

        // Actions
        refreshIncidentsBtn.addActionListener(this::refreshIncidentsList);
        findNearestVehicleBtn.addActionListener(this::findNearestVehicleForSelectedIncident);
        updateGravityBtn.addActionListener(this::updateIncidentGravity);
        updatePositionBtn.addActionListener(this::updateIncidentPosition);
        callReinforcementsBtn.addActionListener(this::callReinforcements);
        markResolvedBtn.addActionListener(this::markIncidentResolved);
        deleteIncidentBtn.addActionListener(this::deleteIncident);

        // Listener pour centrer sur l'incident sélectionné
        existingIncidentsCombo.addActionListener(this::onIncidentSelected);

        return panel;
    }

    private void setupEventHandlers() {
        vehicleCombo.addActionListener(e -> {
            // 1. Mettre à jour les infos textuelles (existant)
            updateFieldsFromSelectedVehicle();

            // 2. AJOUT : Centrer la carte sur le véhicule sélectionné
            Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
            if (selected != null) {
                mapPanel.centerOnVehicle(selected);
            }
        });
    }

    private void updateFieldsFromSelectedVehicle() {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected != null) {
            // Mettre à jour les champs de coordonnées
            GeoPoint pos = selected.getPosition();
            longitudeField.setText(String.format("%.6f", pos.getLongitude()));
            latitudeField.setText(String.format("%.6f", pos.getLatitude()));

            // Afficher le panneau de détails du véhicule
            vehicleDetailsPanel.setVisible(true);

            // Mettre à jour les informations générales
            vehicleImmatriculationLabel.setText("Immatriculation: " + selected.getImmatriculation());
            vehicleNomRadioLabel.setText("Nom radio: " + selected.getNomRadio());

            // Statut avec couleur
            String statutText = "Statut: " + selected.getStatut();
            vehicleStatutLabel.setText(statutText);
            if ("CASERNE".equals(selected.getStatut())) {
                vehicleStatutLabel.setForeground(SUCCESS_COLOR);
            } else if ("EN_MISSION".equals(selected.getStatut())) {
                vehicleStatutLabel.setForeground(DANGER_COLOR);
            } else {
                vehicleStatutLabel.setForeground(ACCENT_COLOR);
            }

            // Disponibilité avec couleur
            String disponibiliteText = "Disponibilité: "
                    + (selected.isDisponible() ? "✅ Disponible" : "❌ Indisponible");
            vehicleDisponibiliteLabel.setText(disponibiliteText);
            vehicleDisponibiliteLabel.setForeground(selected.isDisponible() ? SUCCESS_COLOR : DANGER_COLOR);

            vehicleCaserneLabel.setText("Caserne: " + selected.getCaserneNom());
            vehicleTypeLabel.setText("Type: " + selected.getVehicleType());

            // Mettre à jour les caractéristiques techniques
            if (selected.getCapaciteEau() > 0) {
                vehicleCapaciteEauLabel.setText("💧 Capacité eau: " + selected.getCapaciteEau() + " L");
                vehicleCapaciteEauLabel.setForeground(PRIMARY_COLOR);
            } else {
                vehicleCapaciteEauLabel.setText("💧 Capacité eau: Aucune");
                vehicleCapaciteEauLabel.setForeground(SECONDARY_COLOR);
            }

            if (selected.hasEchelle()) {
                vehicleEchelleLabel.setText("🪜 Échelle: " + selected.getPorteeEchelle() + " m");
                vehicleEchelleLabel.setForeground(PRIMARY_COLOR);
            } else {
                vehicleEchelleLabel.setText("🪜 Échelle: Non");
                vehicleEchelleLabel.setForeground(SECONDARY_COLOR);
            }

            String medicaliseText = "🏥 Médicalisé: " + (selected.isEstMedicalise() ? "✅ Oui" : "❌ Non");
            vehicleMedicaliseLabel.setText(medicaliseText);
            vehicleMedicaliseLabel.setForeground(selected.isEstMedicalise() ? SUCCESS_COLOR : SECONDARY_COLOR);

            vehiclePlacesLabel.setText("👥 Places assises: " + selected.getPlacesAssis());
            vehicleHauteurLabel.setText("📏 Hauteur: " + String.format("%.1f", selected.getHauteur()) + " m");
            vehiclePoidsLabel.setText("⚖️ Poids: " + String.format("%.1f", selected.getPoids()) + " t");

            // Forcer le rafraîchissement du panneau
            vehicleDetailsPanel.revalidate();
            vehicleDetailsPanel.repaint();

        } else {
            // Masquer le panneau si aucun véhicule sélectionné
            vehicleDetailsPanel.setVisible(false);
        }
    }

    private void updateVehiclePosition(ActionEvent e) {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected == null) {
            return;
        }

        try {
            double longitude = Double.parseDouble(longitudeField.getText().replace(',', '.').trim());
            double latitude = Double.parseDouble(latitudeField.getText().replace(',', '.').trim());

            // Validation
            if (longitude < -180 || longitude > 180) {
                throw new IllegalArgumentException("Longitude doit être entre -180° et 180°");
            }
            if (latitude < -90 || latitude > 90) {
                throw new IllegalArgumentException("Latitude doit être entre -90° et 90°");
            }

            // Debug : afficher les coordonnées avant mise à jour
            System.out.println("🔄 Mise à jour position " + selected.getId() + " : " + longitude + ", " + latitude);

            // Mise à jour (inclut l'envoi automatique à la base de données)
            selected.setPosition(longitude, latitude);

            // Forcer le rafraîchissement de la carte
            mapPanel.repaint();

            // Centrer automatiquement la vue sur le véhicule déplacé
            mapPanel.centerOnVehicle(selected);

            // Debug : vérifier que la position a bien été mise à jour
            System.out.println("✅ Position après mise à jour : " + selected.getPosition().getLongitude() + ", "
                    + selected.getPosition().getLatitude());
            System.out.println("💾 Position sauvegardée en base de données via API");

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
            String type = (String) typeIncidentCombo.getSelectedItem();
            double longitude = Double.parseDouble(incidentLonField.getText().replace(',', '.').trim());
            double latitude = Double.parseDouble(incidentLatField.getText().replace(',', '.').trim());
            int gravite = (Integer) graviteCombo.getSelectedItem();

            // Validation
            if (longitude < -180 || longitude > 180) {
                throw new IllegalArgumentException("Longitude doit être entre -180° et 180°");
            }
            if (latitude < -90 || latitude > 90) {
                throw new IllegalArgumentException("Latitude doit être entre -90° et 90°");
            }

            // ✅ NOUVEAU: Publier l'incident directement dans la queue RabbitMQ
            fr.cpe.sdmis.sim.rabbitmq.RabbitMQPublisher publisher = new fr.cpe.sdmis.sim.rabbitmq.RabbitMQPublisher();

            boolean success = publisher.publishIncident(type, latitude, longitude, gravite, "NEW");

            if (success) {
                statusLabel.setText("Incident publié dans la queue RabbitMQ");
                statusLabel.setForeground(new Color(76, 175, 80)); // Vert succès

                // Message de confirmation
                JOptionPane.showMessageDialog(this,
                        "Incident publié avec succès dans RabbitMQ!\n"
                                + "Type: " + type + "\n"
                                + "Position: " + longitude + "°, " + latitude + "°\n"
                                + "Gravité: " + gravite + "/5\n\n"
                                + "L'incident sera traité par l'API et apparaîtra dans le front.",
                        "Incident publié",
                        JOptionPane.INFORMATION_MESSAGE);

                // Centrer la carte sur la position de l'incident
                mapPanel.centerOnLocation(longitude, latitude);

                // Attendre un peu puis actualiser la liste (l'API aura eu le temps de traiter)
                Timer refreshTimer = new Timer(1500, evt -> refreshIncidentsList(null));
                refreshTimer.setRepeats(false);
                refreshTimer.start();

            } else {
                showError("Erreur lors de la publication dans RabbitMQ");
            }

        } catch (NumberFormatException ex) {
            showError("Format de coordonnées invalide pour l'incident");
        } catch (IllegalArgumentException ex) {
            showError(ex.getMessage());
        }
    }

    private void refreshIncidentsList(ActionEvent e) {
        // Récupérer les incidents depuis l'API
        String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
        if (incidentsJson != null && !incidentsJson.equals("[]")) {
            // Charger dans la combo ET sur la carte
            loadActiveIncidentsIntoCombo(incidentsJson);
            loadIncidentsFromJson(incidentsJson);
        }

        statusLabel.setText("Liste des incidents actualisée");
        statusLabel.setForeground(new Color(96, 125, 139));
    }

    private void loadActiveIncidentsIntoCombo(String json) {
        try {
            existingIncidentsCombo.removeAllItems();

            boolean isSimulFormat = json.contains("\"incidentId\"") || json.contains("\"lat\"")
                    || json.contains("\"lon\"");

            java.util.Set<Integer> processedIds = new java.util.HashSet<>();

            String[] incidentParts = json.split("\\},\\{");

            int added = 0;

            for (String part : incidentParts) {
                String incidentPart = part.replace("[{", "").replace("}]", "").replace("{", "").replace("}", "");

                int id;
                String statut;
                int gravite;
                String typeNom;

                if (isSimulFormat) {
                    // Format /api/java-simul/incidents
                    id = extractIntValue(incidentPart, "\"incidentId\":");
                    statut = extractStringValue(incidentPart, "\"status\":");
                    gravite = extractIntValue(incidentPart, "\"gravity\":");
                    if (gravite == 0) {
                        gravite = extractIntValue(incidentPart, "\"severity\":");
                    }
                    typeNom = extractStringValue(incidentPart, "\"type\":");

                    if (statut == null || statut.isEmpty()) {
                        statut = "NEW";
                    }
                    if (gravite == 0) {
                        gravite = 1;
                    }
                    if (typeNom == null || typeNom.isEmpty()) {
                        typeNom = "Incident";
                    }

                } else {
                    // Ancien format API
                    id = extractIntValue(incidentPart, "\"id\":");
                    statut = extractStringValue(incidentPart, "\"statut\":");
                    gravite = extractIntValue(incidentPart, "\"gravite\":");

                    if (statut == null || statut.isEmpty()) {
                        statut = "NEW";
                    }
                    if (gravite == 0) {
                        gravite = 1;
                    }

                    typeNom = "Incident";
                    if (incidentPart.contains("\"typeIncident\"") && incidentPart.contains("\"nom\":")) {
                        typeNom = extractStringValue(incidentPart, "\"nom\":");
                    }
                }

                if (id == 0) {
                    System.out.println("❌ Combo: incident ignoré (id=0) part=" + incidentPart);
                    continue;
                }

                if (processedIds.contains(id)) {
                    continue;
                }
                processedIds.add(id);

                // Emoji (gère NEW/new/EN_COURS/etc.)
                boolean resolved = "TRAITE".equalsIgnoreCase(statut) || "TERMINE".equalsIgnoreCase(statut)
                        || "RESOLVED".equalsIgnoreCase(statut);
                String statusEmoji = resolved ? "✓" : "🚨";

                String displayText = statusEmoji + " Incident #" + id + " - " + typeNom + " - Gravité " + gravite + " ("
                        + statut + ")";
                existingIncidentsCombo.addItem(displayText);
                added++;
            }

            System.out.println("✅ Combo incidents: " + added + " items ajoutés");

            // Optionnel: sélectionner le premier pour déclencher l'affichage des détails
            if (existingIncidentsCombo.getItemCount() > 0) {
                existingIncidentsCombo.setSelectedIndex(0);
            }

        } catch (Exception e) {
            System.err.println("Erreur parsing incidents pour combo : " + e.getMessage());
            e.printStackTrace();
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
        if (incidentId == -1) {
            return;
        }

        // Récupérer l'incident pour conserver les coordonnées lors de la mise à jour
        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
        if (incident == null) {
            showError("Incident introuvable sur la carte");
            return;
        }

        // Appeler l'API pour modifier la gravité (en envoyant aussi les coordonnées)
        boolean success = fr.cpe.sdmis.sim.api.ApiClient.updateIncident(
                incidentId,
                newGravity,
                "NEW",
                incident.getPosition().getLatitude(),
                incident.getPosition().getLongitude());

        if (success) {
            statusLabel.setText("Gravité modifiée pour incident #" + incidentId + " → " + newGravity);
            statusLabel.setForeground(new Color(255, 193, 7));

            // Actualiser la liste et la carte
            refreshIncidentsList(null);
            updateIncidentOnMap(incidentId, newGravity, "NEW");

            JOptionPane.showMessageDialog(this,
                    "Gravité mise à jour!\n"
                            + "Incident #" + incidentId + "\n"
                            + "Nouvelle gravité: " + newGravity + "/5",
                    "Gravité modifiée",
                    JOptionPane.INFORMATION_MESSAGE);
        } else {
            showError("Erreur lors de la modification de la gravité");
        }
    }

    private void updateIncidentPosition(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();

        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }

        // Extraire l'ID de l'incident
        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) {
            return;
        }

        try {
            // Récupérer les nouvelles coordonnées
            double newLongitude = Double.parseDouble(newIncidentLonField.getText().replace(',', '.').trim());
            double newLatitude = Double.parseDouble(newIncidentLatField.getText().replace(',', '.').trim());

            // Validation des coordonnées
            if (newLatitude < -90 || newLatitude > 90) {
                showError("Latitude invalide (doit être entre -90 et 90)");
                return;
            }
            if (newLongitude < -180 || newLongitude > 180) {
                showError("Longitude invalide (doit être entre -180 et 180)");
                return;
            }

            // Trouver l'incident sur la carte et mettre à jour sa position
            fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
            if (incident != null) {
                // Mettre à jour la position sur la carte
                incident.setPosition(new fr.cpe.sdmis.sim.model.GeoPoint(newLongitude, newLatitude));
                mapPanel.repaint();

                // Centrer la carte sur la nouvelle position
                mapPanel.centerOnLocation(newLongitude, newLatitude);

                statusLabel.setText("Position modifiée pour incident #" + incidentId + " → ("
                        + String.format("%.4f", newLongitude) + ", " + String.format("%.4f", newLatitude) + ")");
                statusLabel.setForeground(new Color(156, 39, 176));

                JOptionPane.showMessageDialog(this,
                        "Position mise à jour!\n"
                                + "Incident #" + incidentId + "\n"
                                + "Nouvelle position: " + String.format("%.6f", newLongitude) + ", "
                                + String.format("%.6f", newLatitude),
                        "Position modifiée",
                        JOptionPane.INFORMATION_MESSAGE);
            } else {
                showError("Incident #" + incidentId + " non trouvé sur la carte");
            }

        } catch (NumberFormatException ex) {
            showError("Coordonnées invalides. Veuillez entrer des nombres valides.");
        }
    }

    private void callReinforcements(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();

        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }

        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) {
            return;
        }

        // Simuler l'appel de renforts en augmentant la gravité si elle n'est pas déjà
        // au maximum
        int currentGravity = getCurrentGravity(selectedIncident);
        int newGravity = Math.min(currentGravity + 1, 5); // Maximum 5

        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);

        if (incident == null) {
            showError("Incident introuvable sur la carte");
            return;
        }

        // Mettre à jour l'incident avec la nouvelle gravité pour signaler l'urgence
        boolean success = fr.cpe.sdmis.sim.api.ApiClient.updateIncident(
                incidentId,
                newGravity,
                "EN_COURS",
                incident.getPosition().getLatitude(),
                incident.getPosition().getLongitude());

        if (success) {
            statusLabel.setText(
                    "🚨 Renforts appelés pour incident #" + incidentId + " - Gravité augmentée à " + newGravity);
            statusLabel.setForeground(new Color(255, 152, 0)); // Orange pour urgence

            // Actualiser la liste et la carte
            refreshIncidentsList(null);
            updateIncidentOnMap(incidentId, newGravity, "EN_COURS");

            // Trouver le véhicule le plus proche pour simulation
            String nearestVehicleInfo = "";
            Vehicle nearestVehicle = findNearestVehicleToLocation(
                    incident.getPosition().getLongitude(),
                    incident.getPosition().getLatitude());
            if (nearestVehicle != null) {
                double distance = calculateDistance(
                        incident.getPosition().getLongitude(),
                        incident.getPosition().getLatitude(),
                        nearestVehicle.getPosition().getLongitude(),
                        nearestVehicle.getPosition().getLatitude());
                nearestVehicleInfo = "\nVéhicule le plus proche: " + nearestVehicle.getId()
                        + " (distance: " + String.format("%.2f km", distance) + ")";
            }

            JOptionPane.showMessageDialog(this,
                    "🚨 RENFORTS APPELÉS 🚨\n"
                            + "Incident #" + incidentId + "\n"
                            + "Gravité augmentée: " + currentGravity + " → " + newGravity + "\n"
                            + "Statut: EN_COURS\n"
                            + "ETA estimé: 10-15 minutes" + nearestVehicleInfo,
                    "Renforts en route",
                    JOptionPane.WARNING_MESSAGE);
        } else {
            showError("Erreur lors de l'appel des renforts");
        }
    }

    private void markIncidentResolved(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();
        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }

        int result = JOptionPane.showConfirmDialog(this,
                "Marquer cet incident comme traité ?\n(Il disparaîtra de la liste et de la carte)",
                "Confirmer traitement",
                JOptionPane.YES_NO_OPTION);

        if (result != JOptionPane.YES_OPTION) {
            return;
        }

        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) {
            return;
        }

        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
        if (incident == null) {
            showError("Incident introuvable sur la carte");
            return;
        }

        boolean success = fr.cpe.sdmis.sim.api.ApiClient.updateIncident(
                incidentId,
                incident.getGravite(),
                "DONE",
                incident.getPosition().getLatitude(),
                incident.getPosition().getLongitude());

        if (success) {
            // Mettre à jour l'état local et la carte
            incident.setStatut("DONE");
            mapPanel.removeIncident(incidentId);

            // Rafraîchir les données pour refléter le changement côté front
            refreshIncidentsList(null);

            // Retirer de la combo
            existingIncidentsCombo.removeItem(selectedIncident);

            statusLabel.setText("Incident #" + incidentId + " marqué traité");
            statusLabel.setForeground(new Color(33, 150, 243));
        } else {
            showError("Erreur lors de la mise à jour de l'incident");
        }
    }

    private void deleteIncident(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();

        if (selectedIncident == null) {
            showError("Veuillez sélectionner un incident");
            return;
        }

        int result = JOptionPane.showConfirmDialog(this,
                "Êtes-vous sûr de vouloir supprimer définitivement cet incident ?\n"
                        + "Cette action est irréversible.",
                "Confirmer suppression",
                JOptionPane.YES_NO_OPTION,
                JOptionPane.WARNING_MESSAGE);

        if (result == JOptionPane.YES_OPTION) {
            int incidentId = extractIncidentId(selectedIncident);
            if (incidentId == -1) {
                return;
            }

            // Supprimer via l'API
            boolean success = fr.cpe.sdmis.sim.api.ApiClient.deleteIncident(incidentId);

            if (success) {
                statusLabel.setText("Incident #" + incidentId + " supprimé");
                statusLabel.setForeground(new Color(244, 67, 54));

                // Retirer de la carte et actualiser la liste
                mapPanel.removeIncident(incidentId);
                refreshIncidentsList(null);

                JOptionPane.showMessageDialog(this,
                        "Incident supprimé avec succès!\n"
                                + "Incident #" + incidentId + " définitivement supprimé.",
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

        System.out.println("🔍 DEBUG: Incident sélectionné: " + selectedIncident);

        if (selectedIncident != null && !selectedIncident.isEmpty()) {
            int incidentId = extractIncidentId(selectedIncident);
            System.out.println("🔍 DEBUG: ID extrait: " + incidentId);

            if (incidentId != -1) {
                // Trouver l'incident sur la carte et centrer dessus
                fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
                System.out.println("🔍 DEBUG: Incident trouvé sur carte: " + (incident != null));

                if (incident != null) {
                    System.out.println("🎯 DEBUG: Centrage sur incident #" + incidentId + " à ("
                            + incident.getPosition().getLongitude() + ", "
                            + incident.getPosition().getLatitude() + ")");

                    // Afficher les détails de l'incident
                    displayIncidentDetails(incident);

                    // Centrer la carte sur l'incident (comme pour les véhicules)
                    mapPanel.centerOnIncident(incident);

                    // Mettre à jour la gravité dans le combo pour correspondre à l'incident
                    newGraviteCombo.setSelectedItem(incident.getGravite());

                    // Mettre à jour les champs de création d'incident avec les coordonnées
                    incidentLonField.setText(String.format("%.6f", incident.getPosition().getLongitude()));
                    incidentLatField.setText(String.format("%.6f", incident.getPosition().getLatitude()));
                    graviteCombo.setSelectedItem(incident.getGravite());

                    // Mettre à jour les champs de modification de position
                    newIncidentLonField.setText(String.format("%.6f", incident.getPosition().getLongitude()));
                    newIncidentLatField.setText(String.format("%.6f", incident.getPosition().getLatitude()));

                    statusLabel.setText("🎯 Incident #" + incidentId + " centré - " + incident.getType() + " - Gravité "
                            + incident.getGravite());
                    statusLabel.setForeground(new Color(33, 150, 243));
                } else {
                    System.out.println("⚠️ DEBUG: Incident non trouvé sur carte, récupération depuis API...");
                    // Si l'incident n'est pas sur la carte, essayer de le récupérer depuis l'API
                    displayIncidentDetailsFromAPI(incidentId);
                }
            } else {
                System.out.println("❌ DEBUG: Impossible d'extraire l'ID de l'incident");
            }
        } else {
            System.out.println("🔍 DEBUG: Aucun incident sélectionné, masquage du panneau");
            // Cacher le panneau de détails si aucun incident n'est sélectionné
            incidentDetailsPanel.setVisible(false);
        }
    }

    private void displayIncidentDetails(fr.cpe.sdmis.sim.model.Incident incident) {
        // Afficher le panneau de détails
        incidentDetailsPanel.setVisible(true);

        // Mettre à jour les labels avec les informations de l'incident
        detailIdLabel.setText("ID: #" + incident.getId());
        detailTypeLabel.setText("Type: " + incident.getType());
        detailPositionLabel.setText(String.format("Position: %.4f°, %.4f°",
                incident.getPosition().getLongitude(),
                incident.getPosition().getLatitude()));

        // Gravité avec indicateur visuel
        String graviteText = "Gravité: " + incident.getGravite() + "/5 ";
        for (int i = 0; i < incident.getGravite(); i++) {
            graviteText += "🔥";
        }
        detailGraviteLabel.setText(graviteText);

        // Statut avec emoji
        String statutEmoji = "TRAITE".equals(incident.getStatut()) || "TERMINE".equals(incident.getStatut()) ? "✓"
                : "🚨";
        detailStatutLabel.setText("Statut: " + statutEmoji + " " + incident.getStatut());

        // Description (si disponible)
        String description = incident.getDescription();
        if (description != null && !description.isEmpty()) {
            detailDescriptionLabel.setText("Description: " + description);
            detailDescriptionLabel.setVisible(true);
        } else {
            detailDescriptionLabel.setVisible(false);
        }

        // Forcer le rafraîchissement du panneau
        incidentDetailsPanel.revalidate();
        incidentDetailsPanel.repaint();
    }

    private void displayIncidentDetailsFromAPI(int incidentId) {
        System.out.println("🌐 DEBUG: Récupération incident #" + incidentId + " depuis l'API...");

        // Récupérer les détails de l'incident depuis l'API
        String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
        if (incidentsJson != null) {
            try {
                // Parsing pour trouver l'incident spécifique
                if (incidentsJson.contains("\"id\":" + incidentId)) {
                    System.out.println("✅ DEBUG: Incident #" + incidentId + " trouvé dans l'API");

                    String incidentPart = incidentsJson.split("\"id\":" + incidentId)[1];

                    // Trouver la fin de cet incident
                    int endIndex = incidentPart.indexOf(",{\"id\":");
                    if (endIndex > 0) {
                        incidentPart = incidentPart.substring(0, endIndex);
                    }

                    double latitude = extractDoubleValue(incidentPart, "\"latitude\":");
                    double longitude = extractDoubleValue(incidentPart, "\"longitude\":");
                    int gravite = extractIntValue(incidentPart, "\"gravite\":");
                    String statut = extractStringValue(incidentPart, "\"statut\":");
                    String description = extractStringValue(incidentPart, "\"description\":");

                    System.out.println("📍 DEBUG: Coordonnées incident: (" + longitude + ", " + latitude + ")");

                    String typeNom = "Incident";
                    if (incidentPart.contains("\"typeIncident\":{") && incidentPart.contains("\"nom\":")) {
                        typeNom = extractStringValue(incidentPart, "\"nom\":");
                    }

                    // Afficher le panneau de détails
                    incidentDetailsPanel.setVisible(true);

                    detailIdLabel.setText("ID: #" + incidentId);
                    detailTypeLabel.setText("Type: " + typeNom);
                    detailPositionLabel.setText(String.format("Position: %.4f°, %.4f°", longitude, latitude));

                    String graviteText = "Gravité: " + gravite + "/5 ";
                    for (int i = 0; i < gravite; i++) {
                        graviteText += "🔥";
                    }
                    detailGraviteLabel.setText(graviteText);

                    String statutEmoji = "TRAITE".equals(statut) || "TERMINE".equals(statut) ? "✓" : "🚨";
                    detailStatutLabel.setText("Statut: " + statutEmoji + " " + statut);

                    if (description != null && !description.isEmpty()) {
                        detailDescriptionLabel.setText("Description: " + description);
                        detailDescriptionLabel.setVisible(true);
                    } else {
                        detailDescriptionLabel.setVisible(false);
                    }

                    // Créer un objet Incident temporaire pour le centrage
                    fr.cpe.sdmis.sim.model.Incident tempIncident = new fr.cpe.sdmis.sim.model.Incident(
                            incidentId, typeNom, new fr.cpe.sdmis.sim.model.GeoPoint(longitude, latitude),
                            gravite, statut, description);

                    System.out.println("🎯 DEBUG: Centrage sur incident #" + incidentId + " depuis API");

                    // Centrer sur l'incident (comme pour les véhicules)
                    mapPanel.centerOnIncident(tempIncident);

                    // Mettre à jour les champs
                    newGraviteCombo.setSelectedItem(gravite);
                    incidentLonField.setText(String.format("%.6f", longitude));
                    incidentLatField.setText(String.format("%.6f", latitude));
                    graviteCombo.setSelectedItem(gravite);

                    statusLabel
                            .setText("🎯 Incident #" + incidentId + " centré - " + typeNom + " - Gravité " + gravite);
                    statusLabel.setForeground(new Color(33, 150, 243));

                    // Forcer le rafraîchissement
                    incidentDetailsPanel.revalidate();
                    incidentDetailsPanel.repaint();

                    System.out.println("✅ DEBUG: Centrage terminé pour incident #" + incidentId);
                } else {
                    System.out.println("❌ DEBUG: Incident #" + incidentId + " non trouvé dans l'API");
                }
            } catch (Exception ex) {
                System.err.println("❌ DEBUG: Erreur affichage détails incident : " + ex.getMessage());
                ex.printStackTrace();
                statusLabel.setText("Erreur affichage détails incident #" + incidentId);
                statusLabel.setForeground(Color.RED);
                incidentDetailsPanel.setVisible(false);
            }
        } else {
            System.out.println("❌ DEBUG: Aucune donnée reçue de l'API");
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
                    String incidentPart = incidentsJson.split("\"id\":" + incidentId)[1];

                    // Trouver la fin de cet incident
                    int endIndex = incidentPart.indexOf(",{\"id\":");
                    if (endIndex > 0) {
                        incidentPart = incidentPart.substring(0, endIndex);
                    }

                    double latitude = extractDoubleValue(incidentPart, "\"latitude\":");
                    double longitude = extractDoubleValue(incidentPart, "\"longitude\":");
                    int gravite = extractIntValue(incidentPart, "\"gravite\":");

                    // Centrer sur les coordonnées avec zoom
                    mapPanel.centerOnLocation(longitude, latitude);
                    mapPanel.zoom(2.0); // Zoom avant

                    // Mettre à jour les champs
                    newGraviteCombo.setSelectedItem(gravite);
                    incidentLonField.setText(String.format("%.6f", longitude));
                    incidentLatField.setText(String.format("%.6f", latitude));
                    graviteCombo.setSelectedItem(gravite);

                    statusLabel.setText("🎯 Incident #" + incidentId + " localisé et zoomé - Gravité " + gravite);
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
            double incidentLon = Double.parseDouble(incidentLonField.getText().replace(',', '.').trim());
            double incidentLat = Double.parseDouble(incidentLatField.getText().replace(',', '.').trim());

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

                statusLabel.setText("Véhicule le plus proche: " + nearestVehicle.getId()
                        + " (distance: " + String.format("%.2f km", distance) + ")");
                statusLabel.setForeground(new Color(255, 152, 0));

                // Message informatif
                JOptionPane.showMessageDialog(this,
                        "Véhicule le plus proche trouvé!\n"
                                + "Véhicule: " + nearestVehicle.getId() + "\n"
                                + "Position: " + String.format("%.4f°, %.4f°",
                                        nearestVehicle.getPosition().getLongitude(),
                                        nearestVehicle.getPosition().getLatitude())
                                + "\n"
                                + "Distance estimée: " + String.format("%.2f km", distance),
                        "Véhicule trouvé",
                        JOptionPane.INFORMATION_MESSAGE);

            } else {
                showError("Aucun véhicule disponible");
            }

        } catch (NumberFormatException ex) {
            showError("Veuillez d'abord entrer des coordonnées d'incident valides");
        }
    }

    /**
     * Envoie le véhicule le plus proche vers l'incident sélectionné (pendant la
     * simulation)
     */
    private void sendVehicleToSelectedIncident(ActionEvent e) {
        // Vérifier qu'une simulation est en cours
        if (vehicleSimulation == null || !vehicleSimulation.isRunning()) {
            JOptionPane.showMessageDialog(this,
                    "Aucune simulation en cours !\n\n"
                            + "Pour envoyer un véhicule vers un incident :\n"
                            + "1. Démarrez une simulation (onglet Véhicules → 'Simulation 1 min')\n"
                            + "2. Sélectionnez un incident\n"
                            + "3. Cliquez sur 'Envoyer véhicule'",
                    "Simulation requise",
                    JOptionPane.WARNING_MESSAGE);
            return;
        }

        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();

        if (selectedIncident == null || selectedIncident.isEmpty()) {
            JOptionPane.showMessageDialog(this,
                    "Veuillez d'abord sélectionner un incident dans la liste",
                    "Incident requis",
                    JOptionPane.WARNING_MESSAGE);
            return;
        }

        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) {
            return;
        }

        // Trouver l'incident sur la carte
        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);

        if (incident != null) {
            System.out.println("🚨 Demande d'envoi de véhicule vers incident #" + incidentId);

            // Envoyer le véhicule le plus proche via la simulation
            vehicleSimulation.sendNearestVehicleToIncident(incident);

            // Centrer la carte sur l'incident pour suivre l'action
            mapPanel.centerOnIncident(incident);

            // Message de confirmation
            statusLabel.setText("🚛➡️🚨 Véhicule le plus proche envoyé vers incident #" + incidentId);
            statusLabel.setForeground(new Color(255, 152, 0)); // Orange pour urgence

            // Afficher une notification
            JOptionPane.showMessageDialog(this,
                    "🚛 Véhicule le plus proche envoyé vers l'incident #" + incidentId + " !\n\n"
                            + "📍 La carte a été centrée sur l'incident\n"
                            + "🔍 Suivez la trace colorée du véhicule en mission\n"
                            + "⏱️ Le véhicule arrivera dans quelques secondes",
                    "Véhicule en route",
                    JOptionPane.INFORMATION_MESSAGE);

        } else {
            // Si l'incident n'est pas sur la carte, essayer de le récupérer depuis l'API
            System.out.println("⚠️ Incident #" + incidentId + " non trouvé sur la carte, récupération depuis API...");

            // Récupérer l'incident depuis l'API et créer un objet temporaire
            String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
            if (incidentsJson != null && incidentsJson.contains("\"id\":" + incidentId)) {
                try {
                    String incidentPart = incidentsJson.split("\"id\":" + incidentId)[1];
                    int endIndex = incidentPart.indexOf(",{\"id\":");
                    if (endIndex > 0) {
                        incidentPart = incidentPart.substring(0, endIndex);
                    }

                    double latitude = extractDoubleValue(incidentPart, "\"latitude\":");
                    double longitude = extractDoubleValue(incidentPart, "\"longitude\":");
                    int gravite = extractIntValue(incidentPart, "\"gravite\":");
                    String statut = extractStringValue(incidentPart, "\"statut\":");
                    String description = extractStringValue(incidentPart, "\"description\":");

                    String typeNom = "Incident";
                    if (incidentPart.contains("\"typeIncident\":{") && incidentPart.contains("\"nom\":")) {
                        typeNom = extractStringValue(incidentPart, "\"nom\":");
                    }

                    // Créer un incident temporaire
                    fr.cpe.sdmis.sim.model.Incident tempIncident = new fr.cpe.sdmis.sim.model.Incident(
                            incidentId, typeNom, new fr.cpe.sdmis.sim.model.GeoPoint(longitude, latitude),
                            gravite, statut, description);

                    // Envoyer le véhicule
                    vehicleSimulation.sendNearestVehicleToIncident(tempIncident);

                    // Centrer sur l'incident
                    mapPanel.centerOnIncident(tempIncident);

                    statusLabel.setText("🚛➡️🚨 Véhicule envoyé vers incident #" + incidentId + " (depuis API)");
                    statusLabel.setForeground(new Color(255, 152, 0));

                } catch (Exception ex) {
                    System.err
                            .println("Erreur lors de la récupération de l'incident depuis l'API : " + ex.getMessage());
                    JOptionPane.showMessageDialog(this,
                            "Erreur lors de la récupération de l'incident #" + incidentId,
                            "Erreur",
                            JOptionPane.ERROR_MESSAGE);
                }
            } else {
                JOptionPane.showMessageDialog(this,
                        "Incident #" + incidentId + " non trouvé !",
                        "Incident introuvable",
                        JOptionPane.ERROR_MESSAGE);
            }
        }
    }

    /**
     * Centre la carte sur l'incident sélectionné dans la liste (comme pour les
     * véhicules)
     */
    private void centerOnSelectedIncident(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();

        System.out.println("🎯 DEBUG: Bouton 'Centrer sur incident' cliqué");
        System.out.println("🔍 DEBUG: Incident sélectionné: " + selectedIncident);

        if (selectedIncident == null || selectedIncident.isEmpty()) {
            showError("Veuillez d'abord sélectionner un incident dans la liste");
            return;
        }

        int incidentId = extractIncidentId(selectedIncident);
        System.out.println("🔍 DEBUG: ID extrait: " + incidentId);

        if (incidentId == -1) {
            return;
        }

        // Trouver l'incident sur la carte et centrer dessus (exactement comme pour les
        // véhicules)
        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
        System.out.println("🔍 DEBUG: Incident trouvé sur carte: " + (incident != null));

        if (incident != null) {
            System.out.println("🎯 DEBUG: Centrage direct sur incident #" + incidentId + " à ("
                    + incident.getPosition().getLongitude() + ", "
                    + incident.getPosition().getLatitude() + ")");

            // Centrer la carte sur l'incident (exactement comme mapPanel.centerOnVehicle)
            mapPanel.centerOnIncident(incident);

            // Afficher les détails de l'incident
            displayIncidentDetails(incident);

            // Mettre à jour les champs (comme pour les véhicules)
            newGraviteCombo.setSelectedItem(incident.getGravite());
            incidentLonField.setText(String.format("%.6f", incident.getPosition().getLongitude()));
            incidentLatField.setText(String.format("%.6f", incident.getPosition().getLatitude()));
            graviteCombo.setSelectedItem(incident.getGravite());

            statusLabel.setText("🎯 Incident #" + incidentId + " centré - " + incident.getType() + " - Gravité "
                    + incident.getGravite());
            statusLabel.setForeground(new Color(33, 150, 243));

            System.out.println("✅ DEBUG: Centrage terminé avec succès");
        } else {
            System.out.println("⚠️ DEBUG: Incident non trouvé sur carte, récupération depuis API...");
            // Si l'incident n'est pas sur la carte, le récupérer depuis l'API (comme dans
            // onIncidentSelected)
            displayIncidentDetailsFromAPI(incidentId);
        }
    }

    /**
     * Trouve le véhicule le plus proche de l'incident sélectionné dans la liste
     */
    private void findNearestVehicleForSelectedIncident(ActionEvent e) {
        String selectedIncident = (String) existingIncidentsCombo.getSelectedItem();

        if (selectedIncident == null || selectedIncident.isEmpty()) {
            showError("Veuillez d'abord sélectionner un incident dans la liste");
            return;
        }

        int incidentId = extractIncidentId(selectedIncident);
        if (incidentId == -1) {
            return;
        }

        // Trouver l'incident sur la carte pour récupérer ses coordonnées
        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);

        if (incident != null) {
            // Utiliser les coordonnées de l'incident trouvé sur la carte
            double incidentLon = incident.getPosition().getLongitude();
            double incidentLat = incident.getPosition().getLatitude();

            findNearestVehicleAndSelect(incidentLon, incidentLat, selectedIncident);

        } else {
            // Si l'incident n'est pas sur la carte, essayer de récupérer ses coordonnées
            // depuis l'API
            findNearestVehicleFromAPI(incidentId, selectedIncident);
        }
    }

    /**
     * Trouve et sélectionne le véhicule le plus proche d'une position donnée
     */
    private void findNearestVehicleAndSelect(double incidentLon, double incidentLat, String incidentName) {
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

            statusLabel
                    .setText("🚛 Véhicule assigné à " + incidentName.split(" - ")[0] + ": " + nearestVehicle.getId()
                            + " (distance: " + String.format("%.2f km", distance) + ")");
            statusLabel.setForeground(new Color(255, 152, 0));

            // Message informatif
            JOptionPane.showMessageDialog(this,
                    "🚛 VÉHICULE ASSIGNÉ À L'INCIDENT 🚛\n\n"
                            + "Incident: " + incidentName.split(" - ")[0] + "\n"
                            + "Véhicule assigné: " + nearestVehicle.getId() + "\n"
                            + "Position véhicule: " + String.format("%.4f°, %.4f°",
                                    nearestVehicle.getPosition().getLongitude(),
                                    nearestVehicle.getPosition().getLatitude())
                            + "\n"
                            + "Distance estimée: " + String.format("%.2f km", distance) + "\n"
                            + "Temps d'arrivée estimé: " + String.format("%.0f minutes", distance * 2),
                    "Véhicule assigné",
                    JOptionPane.INFORMATION_MESSAGE);

        } else {
            showError("Aucun véhicule disponible pour cet incident");
        }
    }

    /**
     * Récupère les coordonnées d'un incident depuis l'API et trouve le véhicule
     * le plus proche
     */
    private void findNearestVehicleFromAPI(int incidentId, String incidentName) {
        String incidentsJson = fr.cpe.sdmis.sim.api.ApiClient.getAllIncidents();
        if (incidentsJson != null) {
            try {
                // Parsing pour trouver l'incident spécifique
                if (incidentsJson.contains("\"id\":" + incidentId)) {
                    String incidentPart = incidentsJson.split("\"id\":" + incidentId)[1];

                    // Trouver la fin de cet incident
                    int endIndex = incidentPart.indexOf(",{\"id\":");
                    if (endIndex > 0) {
                        incidentPart = incidentPart.substring(0, endIndex);
                    }

                    double latitude = extractDoubleValue(incidentPart, "\"latitude\":");
                    double longitude = extractDoubleValue(incidentPart, "\"longitude\":");

                    if (latitude != 0.0 && longitude != 0.0) {
                        findNearestVehicleAndSelect(longitude, latitude, incidentName);
                    } else {
                        showError("Impossible de récupérer les coordonnées de l'incident");
                    }
                } else {
                    showError("Incident non trouvé dans la base de données");
                }
            } catch (Exception ex) {
                System.err.println("Erreur récupération coordonnées incident : " + ex.getMessage());
                showError("Erreur lors de la récupération des coordonnées de l'incident");
            }
        } else {
            showError("Impossible de récupérer les données des incidents");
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
        double a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2)
                + Math.cos(lat1Rad) * Math.cos(lat2Rad)
                        * Math.sin(deltaLonRad / 2) * Math.sin(deltaLonRad / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        // Rayon de la Terre en kilomètres
        double earthRadius = 6371.0;

        return earthRadius * c;
    }

    private void testVehicleMovement(ActionEvent e) {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected == null) {
            return;
        }

        // Déplacer le véhicule vers une position légèrement différente pour tester
        double currentLon = selected.getPosition().getLongitude();
        double currentLat = selected.getPosition().getLatitude();

        // Déplacement de 0.001 degré (environ 100m)
        double newLon = currentLon + 0.001;
        double newLat = currentLat + 0.001;

        // Mettre à jour les champs
        longitudeField.setText(String.format("%.6f", newLon));
        latitudeField.setText(String.format("%.6f", newLat));

        // Appliquer le déplacement
        System.out.println("TEST: Déplacement de " + selected.getId() + " vers " + newLon + ", " + newLat);
        selected.setPosition(newLon, newLat);

        // Forcer le rafraîchissement
        mapPanel.repaint();
        mapPanel.centerOnVehicle(selected);

        statusLabel.setText("🚛 Test déplacement: " + selected.getId() + " déplacé");
        statusLabel.setForeground(new Color(255, 152, 0));

        // Message de confirmation
        JOptionPane.showMessageDialog(this,
                "Véhicule " + selected.getId() + " déplacé vers:\n"
                        + "Longitude: " + String.format("%.6f", newLon) + "°\n"
                        + "Latitude: " + String.format("%.6f", newLat) + "°\n"
                        + "Vérifiez la carte pour voir le déplacement!",
                "Test de déplacement",
                JOptionPane.INFORMATION_MESSAGE);
    }

    private void releaseVehicleFromIncident(ActionEvent e) {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected == null) {
            showError("Veuillez sélectionner un véhicule");
            return;
        }

        if (vehicleSimulation == null || !vehicleSimulation.isRunning()) {
            showError("Aucune simulation en cours");
            return;
        }

        // Vérifier si le véhicule est actuellement sur un incident
        List<Vehicle> vehiclesAtIncidents = vehicleSimulation.getVehiclesAtIncidents();
        if (!vehiclesAtIncidents.contains(selected)) {
            showError("Le véhicule " + selected.getId() + " n'est pas actuellement sur un incident");
            return;
        }

        // Demander confirmation
        int result = JOptionPane.showConfirmDialog(this,
                "Êtes-vous sûr de vouloir libérer le véhicule " + selected.getId() + " ?\n"
                        + "Il quittera l'incident et reprendra sa patrouille normale.",
                "Libérer véhicule",
                JOptionPane.YES_NO_OPTION,
                JOptionPane.QUESTION_MESSAGE);

        if (result == JOptionPane.YES_OPTION) {
            // 1. DELETE la route du backend
            try {
                String endpoint = "/vehicles/" + selected.getId() + "/route";
                fr.cpe.sdmis.sim.api.ApiClient.delete(endpoint);
                System.out.println("✅ Route supprimée pour véhicule " + selected.getId());
            } catch (Exception ex) {
                System.err.println("❌ Erreur suppression route: " + ex.getMessage());
                // Continue même si ça échoue
            }

            // 2. Réinitialiser le statut à CASERNE
            try {
                String endpoint = "/vehicles/" + selected.getId() + "/state";
                String jsonBody = String.format(
                        "{\"vehicleId\": %d, \"status\": \"CASERNE\"}",
                        selected.getId());
                fr.cpe.sdmis.sim.api.ApiClient.put(endpoint, jsonBody);
                System.out.println("✅ Statut véhicule " + selected.getId() + " réinitialisé à CASERNE");
            } catch (Exception ex) {
                System.err.println("❌ Erreur mise à jour statut: " + ex.getMessage());
                // Continue même si ça échoue
            }

            // 3. Libérer le véhicule localement
            vehicleSimulation.releaseVehicleFromIncident(selected);

            statusLabel.setText("🚛🔄 Véhicule " + selected.getId() + " libéré - retour en patrouille");
            statusLabel.setForeground(new Color(76, 175, 80));

            JOptionPane.showMessageDialog(this,
                    "Véhicule " + selected.getId() + " libéré avec succès!\n"
                            + "Il reprend maintenant sa patrouille normale.",
                    "Véhicule libéré",
                    JOptionPane.INFORMATION_MESSAGE);
        }
    }

    private void showError(String message) {
        statusLabel.setText("Erreur: " + message);
        statusLabel.setForeground(Color.RED);
        JOptionPane.showMessageDialog(this, message, "Erreur", JOptionPane.ERROR_MESSAGE);
    }

    /**
     * Démarre la simulation de véhicules de 1 minute
     */
    private void startVehicleSimulation(ActionEvent e) {
        if (vehicleSimulation != null && vehicleSimulation.isRunning()) {
            JOptionPane.showMessageDialog(this,
         
                     "Simulation en cours",
                    JOptionPane.WARNING_MESSAGE);
            return;
        }

        // Confirmer le démarrage
        int result = JOptionPane.showConfirmDialog(this,
                "🎬 SIMULATION DE VÉHICULES 🎬\n\n"
                        + "Cette simulation va :\n"
                        + "• Faire bouger les véhicules de façon réaliste pendant 1 minute\n"
                        + "• Afficher leurs traces sur la carte en temps réel\n"
                        + "• Envoyer les positions finales à l'API\n\n"
                        + "Voulez-vous démarrer la simulation ?",
                "Démarrer simulation",
                JOptionPane.YES_NO_OPTION,
                JOptionPane.QUESTION_MESSAGE);

        if (result == JOptionPane.YES_OPTION) {
            // Créer et démarrer la simulation
            vehicleSimulation = new VehicleSimulation(vehicles, mapPanel);
            vehicleSimulation.startSimulation();
            mapPanel.setActiveSimulation(vehicleSimulation); // Connecter pour dessiner les routes

            statusLabel.setText("🎬 Simulation en cours (permanente)");
            statusLabel.setForeground(ACCENT_COLOR);

            // Centrer la vue sur tous les véhicules
            mapPanel.centerOnAllVehicles();
        }
    }

    // --- MÉTHODES IOT (CONVERSION TEXTE -> BINAIRE) ---

    // Codes Ressources et Statuts (Doivent correspondre à MicrobitLink)
    public static final byte RES_EAU = 0;
    public static final byte RES_MED = 1;
    public static final byte RES_ECH = 2;
    public static final byte RES_REN = 3;

    public static final byte STATUS_DIS = 0;
    public static final byte STATUS_INT = 1;
    public static final byte STATUS_HOS = 2;
    public static final byte STATUS_CAS = 3;

    // --- INTERFACE AVEC LA TABLETTE (MAPPING TEXTE -> BINAIRE) ---

    // Dictionnaires statiques pour la correspondance (doivent correspondre au
    // Python)
    private static final String[] LISTE_HOPITAUX = { "Edouard Herriot", "Lyon Sud", "Croix-Rousse", "Desgenettes",
            "Saint-Joseph" };
    private static final String[] LISTE_RENFORTS = { "Equipe Cynophile", "Equipe Plongée", "Groupe GRIMP", "Unité NRBC",
            "Renfort Incendie" };

    /**
     * Appelé par la Tablette pour changer le statut ou partir à l'hôpital
     */
    public void sendIoTStatus(int vehicleId, String statusCode, String detail) {
        if (microbitLink == null)
            return;

        byte statusByte = 0;
        byte infoByte = 0;

        switch (statusCode) {
            case "DISPO":
                statusByte = 0x00; // DISPONIBLE
                break;
            case "INTER":
                statusByte = 0x01; // EN INTERVENTION
                break;
            case "HOPITAL":
                statusByte = 0x02; // VERS HOPITAL
                // On cherche l'index de l'hôpital dans la liste pour l'envoyer comme "info"
                for (int i = 0; i < LISTE_HOPITAUX.length; i++) {
                    if (LISTE_HOPITAUX[i].equals(detail)) {
                        infoByte = (byte) i;
                        break;
                    }
                }
                break;
        }

        System.out.println("📱 [TABLETTE] Status: " + statusCode + " (" + detail + ") -> Byte: " + statusByte
                + " Info: " + infoByte);
        microbitLink.sendStaMessage(vehicleId, statusByte, infoByte);
    }

    /**
     * Appelé par la Tablette pour demander de l'eau ou des renforts
     */
    public void sendIoTRequest(int vehicleId, String type, int quantity, String detail) {
        if (microbitLink == null)
            return;

        byte codeResource = 0;
        int finalQuantity = quantity;

        if (type.equals("EAU")) {
            codeResource = 0; // 0 = EAU (Standard)
        } else if (type.equals("RENFORT")) {
            // On utilise le code 3 (RENFORTS) que le Micro:bit connait
            codeResource = 3;

            // On détermine le sous-type
            int subType = 0;
            if (detail.contains("Cynophile"))
                subType = 10;
            else if (detail.contains("Plong"))
                subType = 11;
            else if (detail.contains("GRIMP"))
                subType = 12;
            else if (detail.contains("NRBC"))
                subType = 13;
            else if (detail.contains("Incendie"))
                subType = 14;

            // HACK : On cache le sous-type dans la quantité
            // Ex: 1 Plongée(11) -> Quantité 111
            if (subType > 0) {
                finalQuantity = (quantity * 100) + subType;
            }
        }

        System.out.println("📱 [TABLETTE] Req: " + type + " -> Code:" + codeResource + " QtyEncoded:" + finalQuantity);

        // Envoi
        microbitLink.sendReqMessage(vehicleId, codeResource, finalQuantity);
    }

    public boolean isMicrobitConnected() {
        return microbitLink != null && microbitLink.isPhysicalConnection();
    }
}
