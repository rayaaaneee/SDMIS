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
    private final JComboBox<String> typeIncidentCombo;
    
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
        
        // Initialiser les champs incidents avec les vrais types de la BDD
        incidentLonField = new JTextField("4.8357", 12);
        incidentLatField = new JTextField("45.7640", 12);
        graviteCombo = new JComboBox<>(new Integer[]{1, 2, 3, 4, 5});
        typeIncidentCombo = new JComboBox<>(new String[]{"Feu Appartement", "Malaise Cardiaque", "Accident Route", "Fuite Produit Chimique"});
        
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
        // Récupérer les véhicules avec leurs dernières positions depuis l'API
        String vehiclesJson = fr.cpe.sdmis.sim.api.ApiClient.getAllVehicles();
        if (vehiclesJson != null && !vehiclesJson.equals("[]")) {
            System.out.println("Véhicules récupérés depuis l'API : " + vehiclesJson);
            try {
                updateVehiclePositionsFromApiVehicles(vehiclesJson);
                return;
            } catch (Exception e) {
                System.err.println("Erreur parsing véhicules depuis API : " + e.getMessage());
            }
        }
        
        // Fallback : récupérer les dernières positions séparément
        String positionsJson = fr.cpe.sdmis.sim.api.ApiClient.getLatestVehiclePositions();
        if (positionsJson != null && !positionsJson.equals("[]")) {
            System.out.println("Dernières positions récupérées : " + positionsJson);
            try {
                updateVehiclePositionsFromJson(positionsJson);
            } catch (Exception e) {
                System.err.println("Erreur parsing positions : " + e.getMessage());
            }
        } else {
            System.out.println("Aucune position trouvée en base");
        }
    }
    
    private void updateVehiclePositionsFromJson(String json) {
        // Parsing basique pour récupérer les dernières positions
        // Format attendu : [{"id":1,"vehiculeId":1,"latitude":45.7640,"longitude":4.8357,"timestamp":"..."}]
        
        if (json.contains("\"vehiculeId\":1")) {
            // Extraire la dernière position du véhicule 1
            String[] parts = json.split("\"vehiculeId\":1");
            if (parts.length > 1) {
                String lastPart = parts[parts.length - 1];
                double[] coords = extractCoordinates(lastPart);
                if (coords != null && vehicles.size() > 0) {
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
                if (coords != null && vehicles.size() > 1) {
                    vehicles.get(1).setPosition(coords[0], coords[1]);
                    System.out.println("TRUCK-2 repositionné à : " + coords[0] + ", " + coords[1]);
                }
            }
        }
        
        // Mettre à jour l'affichage
        updateFieldsFromSelectedVehicle();
        mapPanel.repaint();
    }
    
    private void updateVehiclePositionsFromApiVehicles(String json) {
        // Essayer d'abord le format simplifié, puis fallback vers l'ancien format
        if (json.contains("\"vehicleId\":") && json.contains("\"lat\":") && json.contains("\"lon\":")) {
            // Format simplifié : [{"vehicleId":1,"name":"FPT-CONF","lat":45.74,"lon":4.819}]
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
            if (startIndex == -1) return 0.0;
            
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
            if (startIndex == -1) return 0.0;
            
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
                    return new double[]{longitude, latitude};
                } else {
                    System.out.println("DEBUG: Coordonnées nulles ou zéro");
                }
            } else {
                System.out.println("DEBUG: Pas de latitude/longitude trouvées dans: " + section.substring(0, Math.min(100, section.length())));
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
            if (section.contains("\"lastPosition\":{") && section.contains("\"latitude\":") && section.contains("\"longitude\":")) {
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
            if (section.contains("\"lastPosition\":{") && section.contains("\"latitude\":") && section.contains("\"longitude\":")) {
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
        // Format API : [{"id":1,"typeIncident":{"id":1,"nom":"Feu Appartement"},"latitude":45.7640,"longitude":4.8357,"gravite":3,"statut":"SIGNALE"}]
        
        try {
            // Nettoyer d'abord les incidents existants sur la carte
            mapPanel.clearIncidents();
            
            // Compter le nombre d'incidents
            int incidentCount = json.split("\"id\":").length - 1;
            
            for (int i = 1; i <= incidentCount; i++) {
                if (json.contains("\"id\":" + i)) {
                    try {
                        // Extraire les données de l'incident
                        String incidentPart = json.split("\"id\":" + i)[1];
                        
                        // Trouver la fin de cet incident (jusqu'au prochain ou fin du tableau)
                        int endIndex = incidentPart.indexOf(",{\"id\":");
                        if (endIndex > 0) {
                            incidentPart = incidentPart.substring(0, endIndex);
                        } else {
                            // Dernier incident, chercher la fin du tableau
                            endIndex = incidentPart.indexOf("}]");
                            if (endIndex > 0) {
                                incidentPart = incidentPart.substring(0, endIndex + 1);
                            }
                        }
                        
                        double latitude = extractDoubleValue(incidentPart, "\"latitude\":");
                        double longitude = extractDoubleValue(incidentPart, "\"longitude\":");
                        int gravite = extractIntValue(incidentPart, "\"gravite\":");
                        String statut = extractStringValue(incidentPart, "\"statut\":");
                        
                        // Extraire le type d'incident si disponible
                        String typeNom = "INCIDENT";
                        if (incidentPart.contains("\"typeIncident\":{") && incidentPart.contains("\"nom\":")) {
                            typeNom = extractStringValue(incidentPart, "\"nom\":");
                        }
                        
                        // Vérifier que les coordonnées sont valides
                        if (latitude != 0.0 && longitude != 0.0 && gravite > 0) {
                            // Créer l'incident sur la carte seulement s'il n'est pas traité
                            if (!"TRAITE".equals(statut) && !"TERMINE".equals(statut)) {
                                fr.cpe.sdmis.sim.model.Incident incident = new fr.cpe.sdmis.sim.model.Incident(
                                    i, typeNom, new fr.cpe.sdmis.sim.model.GeoPoint(longitude, latitude), 
                                    gravite, statut
                                );
                                mapPanel.addIncident(incident);
                                
                                System.out.println("Incident #" + i + " chargé : " + typeNom + " à (" + longitude + ", " + latitude + ") gravité " + gravite + " statut " + statut);
                            }
                        } else {
                            System.out.println("Incident #" + i + " ignoré - coordonnées ou gravité invalides : (" + longitude + ", " + latitude + ") gravité " + gravite);
                        }
                        
                    } catch (Exception e) {
                        System.err.println("Erreur chargement incident " + i + " : " + e.getMessage());
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Erreur générale chargement incidents : " + e.getMessage());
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
                return Integer.parseInt(value);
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
        JPanel panel = new JPanel(new GridLayout(4, 1, 5, 5));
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
        
        panel.add(updateBtn);
        panel.add(centerBtn);
        panel.add(followBtn);
        panel.add(testMoveBtn);
        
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
        
        // Type d'incident
        gbc.gridx = 0; gbc.gridy = 2; gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Type:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(typeIncidentCombo, gbc);
        
        // Gravité
        gbc.gridx = 0; gbc.gridy = 3; gbc.fill = GridBagConstraints.NONE;
        panel.add(new JLabel("Gravité:"), gbc);
        gbc.gridx = 1; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(graviteCombo, gbc);
        
        // Bouton de création seulement
        JButton createIncidentBtn = new JButton("Créer Incident");
        createIncidentBtn.setBackground(new Color(244, 67, 54));
        createIncidentBtn.setForeground(Color.WHITE);
        createIncidentBtn.setFocusPainted(false);
        
        gbc.gridx = 0; gbc.gridy = 4; gbc.gridwidth = 2; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(createIncidentBtn, gbc);
        
        // Actions
        createIncidentBtn.addActionListener(this::createIncident);
        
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
        JPanel actionButtonPanel = new JPanel(new GridLayout(6, 1, 3, 3));
        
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
        actionButtonPanel.add(callReinforcementsBtn);
        actionButtonPanel.add(markResolvedBtn);
        actionButtonPanel.add(deleteIncidentBtn);
        
        gbc.gridx = 0; gbc.gridy = 2; gbc.gridwidth = 2; gbc.fill = GridBagConstraints.HORIZONTAL;
        panel.add(actionButtonPanel, gbc);
        
        // Actions
        refreshIncidentsBtn.addActionListener(this::refreshIncidentsList);
        findNearestVehicleBtn.addActionListener(this::findNearestVehicleForSelectedIncident);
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
            
            // Debug : afficher les coordonnées avant mise à jour
            System.out.println("Mise à jour position " + selected.getId() + " : " + longitude + ", " + latitude);
            
            // Mise à jour (inclut l'envoi automatique à la base de données)
            selected.setPosition(longitude, latitude);
            
            // Forcer le rafraîchissement de la carte
            mapPanel.repaint();
            
            // Centrer automatiquement la vue sur le véhicule déplacé
            mapPanel.centerOnVehicle(selected);
            
            // Debug : vérifier que la position a bien été mise à jour
            System.out.println("Position après mise à jour : " + selected.getPosition().getLongitude() + ", " + selected.getPosition().getLatitude());
            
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
            String type = (String) typeIncidentCombo.getSelectedItem(); // Type sélectionné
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
        // Charger seulement les incidents non traités (statut != "TRAITE" et != "TERMINE")
        try {
            // Parsing basique pour trouver les incidents actifs
            String[] incidents = json.split("\\{\"id\":");
            
            for (int i = 1; i < incidents.length; i++) {
                String incidentData = incidents[i];
                
                try {
                    // Extraire l'ID
                    int id = Integer.parseInt(incidentData.split(",")[0].trim());
                    
                    // Extraire le statut
                    String statut = extractStringValue(incidentData, "\"statut\":");
                    if (statut.isEmpty()) {
                        statut = "SIGNALE"; // par défaut
                    }
                    
                    // Extraire la gravité
                    int gravite = extractIntValue(incidentData, "\"gravite\":");
                    if (gravite == 0) {
                        gravite = 1; // par défaut
                    }
                    
                    // Extraire le type d'incident si disponible
                    String typeNom = "INCIDENT";
                    if (incidentData.contains("\"typeIncident\":{") && incidentData.contains("\"nom\":")) {
                        typeNom = extractStringValue(incidentData, "\"nom\":");
                    }
                    
                    // Ajouter seulement si pas traité
                    if (!"TRAITE".equals(statut) && !"TERMINE".equals(statut)) {
                        String displayText = "Incident #" + id + " - " + typeNom + " - Gravité " + gravite + " (" + statut + ")";
                        existingIncidentsCombo.addItem(displayText);
                    }
                } catch (Exception e) {
                    System.err.println("Erreur parsing incident individuel : " + e.getMessage());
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
        
        // Simuler l'appel de renforts en augmentant la gravité si elle n'est pas déjà au maximum
        int currentGravity = getCurrentGravity(selectedIncident);
        int newGravity = Math.min(currentGravity + 1, 5); // Maximum 5
        
        // Mettre à jour l'incident avec la nouvelle gravité pour signaler l'urgence
        boolean success = fr.cpe.sdmis.sim.api.ApiClient.updateIncident(incidentId, newGravity, "EN_COURS");
        
        if (success) {
            statusLabel.setText("🚨 Renforts appelés pour incident #" + incidentId + " - Gravité augmentée à " + newGravity);
            statusLabel.setForeground(new Color(255, 152, 0)); // Orange pour urgence
            
            // Actualiser la liste et la carte
            refreshIncidentsList(null);
            updateIncidentOnMap(incidentId, newGravity, "EN_COURS");
            
            // Trouver le véhicule le plus proche pour simulation
            fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
            String nearestVehicleInfo = "";
            if (incident != null) {
                Vehicle nearestVehicle = findNearestVehicleToLocation(
                    incident.getPosition().getLongitude(), 
                    incident.getPosition().getLatitude()
                );
                if (nearestVehicle != null) {
                    double distance = calculateDistance(
                        incident.getPosition().getLongitude(), 
                        incident.getPosition().getLatitude(),
                        nearestVehicle.getPosition().getLongitude(),
                        nearestVehicle.getPosition().getLatitude()
                    );
                    nearestVehicleInfo = "\nVéhicule le plus proche: " + nearestVehicle.getId() + 
                                       " (distance: " + String.format("%.2f km", distance) + ")";
                }
            }
            
            JOptionPane.showMessageDialog(this,
                "🚨 RENFORTS APPELÉS 🚨\n" +
                "Incident #" + incidentId + "\n" +
                "Gravité augmentée: " + currentGravity + " → " + newGravity + "\n" +
                "Statut: EN_COURS\n" +
                "ETA estimé: 10-15 minutes" + nearestVehicleInfo,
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
                // Trouver l'incident sur la carte et centrer dessus avec zoom
                fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
                if (incident != null) {
                    // Centrer la carte sur l'incident et zoomer
                    mapPanel.centerOnLocation(incident.getPosition().getLongitude(), 
                                            incident.getPosition().getLatitude());
                    mapPanel.zoom(2.0); // Zoom avant pour mieux voir l'incident
                    
                    // Mettre à jour la gravité dans le combo pour correspondre à l'incident
                    newGraviteCombo.setSelectedItem(incident.getGravite());
                    
                    // Mettre à jour les champs de création d'incident avec les coordonnées
                    incidentLonField.setText(String.format("%.6f", incident.getPosition().getLongitude()));
                    incidentLatField.setText(String.format("%.6f", incident.getPosition().getLatitude()));
                    graviteCombo.setSelectedItem(incident.getGravite());
                    
                    statusLabel.setText("🎯 Incident #" + incidentId + " sélectionné et zoomé - Gravité " + incident.getGravite());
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
        if (incidentId == -1) return;
        
        // Trouver l'incident sur la carte pour récupérer ses coordonnées
        fr.cpe.sdmis.sim.model.Incident incident = findIncidentOnMap(incidentId);
        
        if (incident != null) {
            // Utiliser les coordonnées de l'incident trouvé sur la carte
            double incidentLon = incident.getPosition().getLongitude();
            double incidentLat = incident.getPosition().getLatitude();
            
            findNearestVehicleAndSelect(incidentLon, incidentLat, selectedIncident);
            
        } else {
            // Si l'incident n'est pas sur la carte, essayer de récupérer ses coordonnées depuis l'API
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
            
            statusLabel.setText("🚛 Véhicule assigné à " + incidentName.split(" - ")[0] + ": " + nearestVehicle.getId() + 
                              " (distance: " + String.format("%.2f km", distance) + ")");
            statusLabel.setForeground(new Color(255, 152, 0));
            
            // Message informatif
            JOptionPane.showMessageDialog(this,
                "🚛 VÉHICULE ASSIGNÉ À L'INCIDENT 🚛\n\n" +
                "Incident: " + incidentName.split(" - ")[0] + "\n" +
                "Véhicule assigné: " + nearestVehicle.getId() + "\n" +
                "Position véhicule: " + String.format("%.4f°, %.4f°", 
                                           nearestVehicle.getPosition().getLongitude(),
                                           nearestVehicle.getPosition().getLatitude()) + "\n" +
                "Distance estimée: " + String.format("%.2f km", distance) + "\n" +
                "Temps d'arrivée estimé: " + String.format("%.0f minutes", distance * 2),
                "Véhicule assigné",
                JOptionPane.INFORMATION_MESSAGE);
            
        } else {
            showError("Aucun véhicule disponible pour cet incident");
        }
    }
    
    /**
     * Récupère les coordonnées d'un incident depuis l'API et trouve le véhicule le plus proche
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
        double a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
                   Math.cos(lat1Rad) * Math.cos(lat2Rad) *
                   Math.sin(deltaLonRad / 2) * Math.sin(deltaLonRad / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        // Rayon de la Terre en kilomètres
        double earthRadius = 6371.0;
        
        return earthRadius * c;
    }
    
    private void testVehicleMovement(ActionEvent e) {
        Vehicle selected = (Vehicle) vehicleCombo.getSelectedItem();
        if (selected == null) return;
        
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
            "Véhicule " + selected.getId() + " déplacé vers:\n" +
            "Longitude: " + String.format("%.6f", newLon) + "°\n" +
            "Latitude: " + String.format("%.6f", newLat) + "°\n" +
            "Vérifiez la carte pour voir le déplacement!",
            "Test de déplacement",
            JOptionPane.INFORMATION_MESSAGE);
    }
    
    private void showError(String message) {
        statusLabel.setText("Erreur: " + message);
        statusLabel.setForeground(Color.RED);
        JOptionPane.showMessageDialog(this, message, "Erreur", JOptionPane.ERROR_MESSAGE);
    }
}