package fr.cpe.sdmis.sim.gui;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Cursor;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.Point;
import java.awt.RenderingHints;
import java.awt.Stroke;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.event.MouseWheelEvent;
import java.awt.event.MouseWheelListener;
import java.awt.geom.Ellipse2D;
import java.awt.geom.Rectangle2D;
import java.util.ArrayList;
import java.util.List;

import javax.swing.BorderFactory;
import javax.swing.JPanel;
import javax.swing.SwingUtilities;

import fr.cpe.sdmis.sim.model.FireStation;
import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Incident;
import fr.cpe.sdmis.sim.model.Vehicle;

public class VehicleMapPanel extends JPanel {

    private final List<Vehicle> vehicles;
    private final List<Incident> incidents;
    private final List<FireStation> fireStations;

    // Vue centrée sur Lyon par défaut
    private double centerLongitude = 4.8378;
    private double centerLatitude = 45.7660;
    private double scale = 100000; // pixels par degré

    // Variables pour le glisser-déposer
    private boolean isDragging = false;
    private Point lastMousePoint;

    // Système de traces pour la simulation
    private boolean tracesEnabled = false;
    private java.util.Map<Vehicle, List<GeoPoint>> vehicleTraces;
    
    // Simulation active pour dessiner les routes
    private VehicleSimulation activeSimulation;

    public VehicleMapPanel(List<Vehicle> vehicles) {
        this.vehicles = vehicles;
        this.incidents = new ArrayList<>();
        this.fireStations = new ArrayList<>();
        this.vehicleTraces = new java.util.HashMap<>();
        setBackground(new Color(240, 248, 255)); // Bleu très clair
        setBorder(BorderFactory.createLoweredBevelBorder());

        // Ajouter le support de la molette pour le zoom
        addMouseWheelListener(new MouseWheelListener() {
            @Override
            public void mouseWheelMoved(MouseWheelEvent e) {
                double zoomFactor = e.getWheelRotation() < 0 ? 1.2 : 0.83;
                zoom(zoomFactor);
            }
        });

        // Ajouter le support du glisser-déposer pour la navigation
        MouseAdapter mouseHandler = new MouseAdapter() {
            @Override
            public void mousePressed(MouseEvent e) {
                if (SwingUtilities.isLeftMouseButton(e)) {
                    isDragging = true;
                    lastMousePoint = e.getPoint();
                    setCursor(Cursor.getPredefinedCursor(Cursor.MOVE_CURSOR));
                }
            }

            @Override
            public void mouseReleased(MouseEvent e) {
                if (SwingUtilities.isLeftMouseButton(e)) {
                    isDragging = false;
                    setCursor(Cursor.getDefaultCursor());
                }
            }

            @Override
            public void mouseDragged(MouseEvent e) {
                if (isDragging && lastMousePoint != null) {
                    Point currentPoint = e.getPoint();

                    // Calculer le déplacement en pixels
                    int deltaX = currentPoint.x - lastMousePoint.x;
                    int deltaY = currentPoint.y - lastMousePoint.y;

                    // Convertir en déplacement géographique
                    double deltaLon = -deltaX / scale; // Négatif car déplacement inverse
                    double deltaLat = deltaY / scale; // Positif car Y inversé

                    // Appliquer le déplacement
                    centerLongitude += deltaLon;
                    centerLatitude += deltaLat;

                    lastMousePoint = currentPoint;
                    repaint();
                }
            }

            @Override
            public void mouseClicked(MouseEvent e) {
                if (SwingUtilities.isLeftMouseButton(e) && e.getClickCount() == 2) {
                    // Double-clic pour centrer sur ce point
                    double clickLon = screenToLongitude(e.getX());
                    double clickLat = screenToLatitude(e.getY());
                    centerOnLocation(clickLon, clickLat);
                }
            }
        };

        addMouseListener(mouseHandler);
        addMouseMotionListener(mouseHandler);

        // Centrer sur les véhicules au démarrage
        SwingUtilities.invokeLater(this::centerOnAllVehicles);
    }

    /**
     * Alimente la carte avec les casernes récupérées en base.
     */
    public void setFireStations(List<FireStation> stations) {
        fireStations.clear();
        if (stations != null) {
            fireStations.addAll(stations);
        }
        repaint();
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);

        Graphics2D g2d = (Graphics2D) g;
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2d.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);

        drawGrid(g2d);
        drawTraces(g2d);
        drawActiveRoutes(g2d);  // Dessiner les routes actives
        drawFireStations(g2d);  // Ajouter les casernes
        drawVehicles(g2d);
        drawIncidents(g2d);
    }
    
    /**
     * Dessine les routes actives des véhicules qui suivent un itinéraire
     */
    private void drawActiveRoutes(Graphics2D g2d) {
        // Dessiner les routes depuis la simulation si elle existe
        if (activeSimulation != null) {
            activeSimulation.drawActiveRoutes(g2d);
        }
    }
    
    /**
     * Définit la simulation active pour dessiner les routes
     */
    public void setActiveSimulation(VehicleSimulation simulation) {
        this.activeSimulation = simulation;
    }
    
    /**
     * Dessine une route spécifique sous forme de polyline
     */
    public void drawRoute(Graphics2D g2d, List<GeoPoint> waypoints, Color color) {
        if (waypoints == null || waypoints.size() < 2) return;
        
        g2d.setColor(color);
        g2d.setStroke(new BasicStroke(3, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));        
        for (int i = 1; i < waypoints.size(); i++) {
            GeoPoint prev = waypoints.get(i - 1);
            GeoPoint curr = waypoints.get(i);
            
            int x1 = longitudeToScreen(prev.getLongitude());
            int y1 = latitudeToScreen(prev.getLatitude());
            int x2 = longitudeToScreen(curr.getLongitude());
            int y2 = latitudeToScreen(curr.getLatitude());
            
            g2d.drawLine(x1, y1, x2, y2);
        }
        
        // Réinitialiser le stroke
        g2d.setStroke(new BasicStroke(1));
    }

    private void drawGrid(Graphics2D g2d) {
        int width = getWidth();
        int height = getHeight();

        // Couleur de grille subtile
        g2d.setColor(new Color(200, 220, 240));
        g2d.setStroke(new BasicStroke(1));

        // Calculer l'espacement de la grille
        double gridSpacing = 0.001; // 0.001 degré
        if (scale < 50000)
            gridSpacing = 0.01;
        if (scale < 10000)
            gridSpacing = 0.1;

        // Lignes verticales (longitude)
        double startLon = centerLongitude - width / (2.0 * scale);
        double endLon = centerLongitude + width / (2.0 * scale);

        for (double lon = Math.floor(startLon / gridSpacing) * gridSpacing; lon <= endLon; lon += gridSpacing) {
            int x = longitudeToScreen(lon);
            if (x >= 0 && x <= width) {
                g2d.drawLine(x, 0, x, height);

                g2d.setColor(new Color(200, 220, 240));
            }
        }

        // Lignes horizontales (latitude)
        double startLat = centerLatitude - height / (2.0 * scale);
        double endLat = centerLatitude + height / (2.0 * scale);

        for (double lat = Math.floor(startLat / gridSpacing) * gridSpacing; lat <= endLat; lat += gridSpacing) {
            int y = latitudeToScreen(lat);
            if (y >= 0 && y <= height) {
                g2d.drawLine(0, y, width, y);

                g2d.setColor(new Color(200, 220, 240));
            }
        }

        // Axes principaux
        g2d.setColor(new Color(100, 150, 200));
        g2d.setStroke(new BasicStroke(2));

        // Axe longitude = 0
        if (centerLongitude - width / (2.0 * scale) <= 0 && centerLongitude + width / (2.0 * scale) >= 0) {
            int x = longitudeToScreen(0);
            g2d.drawLine(x, 0, x, height);
        }

        // Axe latitude = 0
        if (centerLatitude - height / (2.0 * scale) <= 0 && centerLatitude + height / (2.0 * scale) >= 0) {
            int y = latitudeToScreen(0);
            g2d.drawLine(0, y, width, y);
        }

        // ===== NOUVEAUX AXES DYNAMIQUES =====
        drawDynamicAxes(g2d, width, height, startLon, endLon, startLat, endLat, gridSpacing);
    }

    /**
     * Dessine les axes X et Y dynamiques avec les coordonnées géographiques
     */
    private void drawDynamicAxes(Graphics2D g2d, int width, int height,
            double startLon, double endLon, double startLat, double endLat,
            double gridSpacing) {

        // Configuration des axes
        Color axisColor = new Color(60, 60, 60, 200);
        Color textColor = new Color(40, 40, 40, 220);
        Color bgColor = new Color(255, 255, 255, 200);

        Font axisFont = new Font("Arial", Font.BOLD, 11);
        Font coordFont = new Font("Courier New", Font.PLAIN, 10);

        g2d.setFont(axisFont);
        FontMetrics fm = g2d.getFontMetrics();

        // ===== AXE X (LONGITUDE) - EN BAS =====
        g2d.setColor(axisColor);
        g2d.setStroke(new BasicStroke(2));

        // Ligne principale de l'axe X
        int axisXY = height - 25;
        g2d.drawLine(0, axisXY, width, axisXY);

        // Graduations et labels de longitude
        for (double lon = Math.ceil(startLon / gridSpacing) * gridSpacing; lon <= endLon; lon += gridSpacing) {
            int x = longitudeToScreen(lon);
            if (x >= 30 && x <= width - 30) {
                // Graduation
                g2d.drawLine(x, axisXY - 5, x, axisXY + 5);

                // Label de longitude
                String lonText = String.format("%.3f°E", lon);
                if (lon < 0)
                    lonText = String.format("%.3f°W", Math.abs(lon));

                int textWidth = fm.stringWidth(lonText);

                // Fond du texte
                g2d.setColor(bgColor);
                g2d.fillRoundRect(x - textWidth / 2 - 3, axisXY + 8, textWidth + 6, fm.getHeight() + 2, 3, 3);

                // Texte
                g2d.setColor(textColor);
                g2d.drawString(lonText, x - textWidth / 2, axisXY + 8 + fm.getAscent());

                g2d.setColor(axisColor);
            }
        }

        // ===== AXE Y (LATITUDE) - À GAUCHE =====

        // Ligne principale de l'axe Y
        int axisYX = 80;
        g2d.drawLine(axisYX, 0, axisYX, height);

        // Graduations et labels de latitude
        for (double lat = Math.ceil(startLat / gridSpacing) * gridSpacing; lat <= endLat; lat += gridSpacing) {
            int y = latitudeToScreen(lat);
            if (y >= 30 && y <= height - 50) {
                // Graduation
                g2d.drawLine(axisYX - 5, y, axisYX + 5, y);

                // Label de latitude
                String latText = String.format("%.3f°N", lat);
                if (lat < 0)
                    latText = String.format("%.3f°S", Math.abs(lat));

                int textWidth = fm.stringWidth(latText);

                // Fond du texte
                g2d.setColor(bgColor);
                g2d.fillRoundRect(5, y - fm.getHeight() / 2 - 1, textWidth + 6, fm.getHeight() + 2, 3, 3);

                // Texte
                g2d.setColor(textColor);
                g2d.drawString(latText, 8, y + fm.getAscent() / 2);

                g2d.setColor(axisColor);
            }
        }

        // ===== INDICATEUR DE POSITION CENTRALE =====
        drawCenterIndicator(g2d, width, height);

        // ===== ÉCHELLE ET ZOOM =====
        drawScaleInfo(g2d, width, height);
    }

    /**
     * Dessine un indicateur au centre de l'écran avec les coordonnées exactes
     */
    private void drawCenterIndicator(Graphics2D g2d, int width, int height) {
        int centerX = width / 2;
        int centerY = height / 2;

        // Croix centrale
        g2d.setColor(new Color(220, 50, 50, 180));
        g2d.setStroke(new BasicStroke(2));

        // Lignes de la croix
        g2d.drawLine(centerX - 15, centerY, centerX + 15, centerY);
        g2d.drawLine(centerX, centerY - 15, centerX, centerY + 15);

        // Cercle central
        g2d.setStroke(new BasicStroke(1));
        g2d.drawOval(centerX - 3, centerY - 3, 6, 6);

        // Coordonnées du centre
        String centerCoords = String.format("%.6f°, %.6f°", centerLongitude, centerLatitude);

        g2d.setFont(new Font("Courier New", Font.BOLD, 11));
        FontMetrics fm = g2d.getFontMetrics();
        int textWidth = fm.stringWidth(centerCoords);

        // Fond du texte
        g2d.setColor(new Color(255, 255, 255, 230));
        g2d.fillRoundRect(centerX - textWidth / 2 - 5, centerY - 25, textWidth + 10, fm.getHeight() + 4, 5, 5);

        // Bordure
        g2d.setColor(new Color(220, 50, 50, 200));
        g2d.drawRoundRect(centerX - textWidth / 2 - 5, centerY - 25, textWidth + 10, fm.getHeight() + 4, 5, 5);

        // Texte des coordonnées
        g2d.setColor(new Color(220, 50, 50));
        g2d.drawString(centerCoords, centerX - textWidth / 2, centerY - 25 + fm.getAscent() + 2);
    }

    /**
     * Affiche les informations d'échelle et de zoom
     */
    private void drawScaleInfo(Graphics2D g2d, int width, int height) {
        // Informations en haut à droite
        g2d.setFont(new Font("Arial", Font.PLAIN, 10));
        FontMetrics fm = g2d.getFontMetrics();

        String zoomInfo = String.format("Zoom: %.0f", scale);
        String scaleInfo = String.format("1px ≈ %.1fm", 111320.0 / scale); // Approximation

        int infoX = width - 120;
        int infoY = 15;

        // Fond
        g2d.setColor(new Color(255, 255, 255, 200));
        g2d.fillRoundRect(infoX - 5, infoY, 115, 35, 5, 5);

        // Bordure
        g2d.setColor(new Color(150, 150, 150, 150));
        g2d.drawRoundRect(infoX - 5, infoY, 115, 35, 5, 5);

        // Texte
        g2d.setColor(new Color(60, 60, 60));
        g2d.drawString(zoomInfo, infoX, infoY + fm.getAscent() + 2);
        g2d.drawString(scaleInfo, infoX, infoY + fm.getAscent() + 15);
    }

    private void drawVehicles(Graphics2D g2d) {
        for (Vehicle vehicle : vehicles) {
            GeoPoint pos = vehicle.getPosition();
            int x = longitudeToScreen(pos.getLongitude());
            int y = latitudeToScreen(pos.getLatitude());

            // Vérifier si le véhicule est visible
            if (x < -50 || x > getWidth() + 50 || y < -50 || y > getHeight() + 50) {
                continue;
            }

            // Dessiner le véhicule
            drawVehicle(g2d, vehicle, x, y);
        }
    }

    private void drawVehicle(Graphics2D g2d, Vehicle vehicle, int x, int y) {
        // Taille du véhicule adaptée au zoom
        int size = Math.max(16, Math.min(30, (int) (scale / 5000)));

        // Couleur différente selon l'ID
        Color vehicleColor;
        if (vehicle.getDatabaseId() == 1) {
            vehicleColor = new Color(220, 50, 50); // Rouge pour TRUCK-1
        } else {
            vehicleColor = new Color(50, 150, 220); // Bleu pour TRUCK-2
        }

        // Ombre
        g2d.setColor(new Color(0, 0, 0, 80));
        g2d.fill(new Ellipse2D.Double(x - size / 2 + 3, y - size / 2 + 3, size, size));

        // Corps du véhicule
        g2d.setColor(vehicleColor);
        g2d.fill(new Ellipse2D.Double(x - size / 2, y - size / 2, size, size));

        // Bordure
        g2d.setColor(vehicleColor.darker());
        g2d.setStroke(new BasicStroke(3));
        g2d.draw(new Ellipse2D.Double(x - size / 2, y - size / 2, size, size));

        // ID du véhicule
        g2d.setColor(Color.WHITE);
        g2d.setFont(new Font("Arial", Font.BOLD, Math.max(10, size / 2)));
        FontMetrics fm = g2d.getFontMetrics();
        String id = String.valueOf(vehicle.getDatabaseId());
        int textWidth = fm.stringWidth(id);
        g2d.drawString(id, x - textWidth / 2, y + fm.getHeight() / 4);

        // Label avec nom seulement (seulement si assez zoomé)
        if (scale > 30000) {
            g2d.setColor(Color.BLACK);
            g2d.setFont(new Font("Arial", Font.PLAIN, 12));
            String label = vehicle.getId();

            // Fond du label
            Rectangle2D bounds = g2d.getFontMetrics().getStringBounds(label, g2d);
            int labelX = x + size / 2 + 8;
            int labelY = y - (int) bounds.getHeight() / 2;

            g2d.setColor(new Color(255, 255, 255, 230));
            g2d.fillRoundRect(labelX - 3, labelY - 2,
                    (int) bounds.getWidth() + 6, (int) bounds.getHeight() + 4, 5, 5);

            g2d.setColor(Color.GRAY);
            g2d.drawRoundRect(labelX - 3, labelY - 2,
                    (int) bounds.getWidth() + 6, (int) bounds.getHeight() + 4, 5, 5);

            // Texte du label
            g2d.setColor(Color.BLACK);
            g2d.drawString(label, labelX, y + 4);
        }
    }

    private void drawIncidents(Graphics2D g2d) {
        System.out.println("🎨 Dessin de " + incidents.size() + " incidents");

        for (Incident incident : incidents) {
            GeoPoint pos = incident.getPosition();
            int x = longitudeToScreen(pos.getLongitude());
            int y = latitudeToScreen(pos.getLatitude());

            // Debug spécial pour l'incident 9
            if (incident.getId() == 9) {
                System.out.println("🔍 DEBUG Incident #9 trouvé dans la liste - Position: (" + pos.getLongitude() + ", "
                        + pos.getLatitude() + ") -> Écran: (" + x + ", " + y + ")");
                System.out.println("🔍 DEBUG Incident #9 - Taille écran: " + getWidth() + "x" + getHeight());
            }

            // Vérifier si l'incident est visible
            if (x < -50 || x > getWidth() + 50 || y < -50 || y > getHeight() + 50) {
                if (incident.getId() == 9) {
                    System.out.println("❌ DEBUG Incident #9 - HORS ÉCRAN ! Position écran: (" + x + ", " + y
                            + "), limites: 0-" + getWidth() + " x 0-" + getHeight());
                }
                continue;
            }

            if (incident.getId() == 9) {
                System.out.println("✅ DEBUG Incident #9 - VISIBLE, dessin en cours...");
            }

            // Dessiner l'incident
            drawIncident(g2d, incident, x, y);
        }
    }

    private void drawIncident(Graphics2D g2d, Incident incident, int x, int y) {
        // Debug pour l'incident 9
        if (incident.getId() == 9) {
            System.out.println(
                    "🔍 DEBUG Incident #9 - Statut: " + incident.getStatut() + ", Gravité: " + incident.getGravite());
        }

        // Vérifier si l'incident est traité
        boolean isResolved = "TRAITE".equals(incident.getStatut()) || "TERMINE".equals(incident.getStatut());

        // Taille de l'icône selon la gravité (minimum 20 pour être visible)
        int size = Math.max(20, 16 + (incident.getGravite() * 4)); // Plus grave = plus gros

        // Debug pour l'incident 9
        if (incident.getId() == 9) {
            System.out.println("🔍 DEBUG Incident #9 - isResolved: " + isResolved + ", size: " + size + ", position: ("
                    + x + ", " + y + ")");
        }

        // Couleur selon la gravité et le statut
        Color fireColor;
        if (isResolved) {
            // Incidents traités en gris
            fireColor = new Color(150, 150, 150, 150); // Gris semi-transparent
        } else {
            // Incidents actifs en couleur selon gravité
            switch (incident.getGravite()) {
                case 1:
                    fireColor = new Color(255, 165, 0, 200);
                    break; // Orange clair plus opaque
                case 2:
                    fireColor = new Color(255, 140, 0, 200);
                    break; // Orange
                case 3:
                    fireColor = new Color(255, 69, 0, 200);
                    break; // Rouge-orange
                case 4:
                    fireColor = new Color(220, 20, 60, 200);
                    break; // Rouge foncé
                case 5:
                    fireColor = new Color(139, 0, 0, 200);
                    break; // Rouge très foncé
                default:
                    fireColor = new Color(255, 69, 0, 200);
                    break;
            }
        }

        // Debug pour l'incident 9
        if (incident.getId() == 9) {
            System.out.println("🔍 DEBUG Incident #9 - fireColor: " + fireColor);
        }

        // Ombre de l'incident (plus légère si traité)
        int shadowAlpha = isResolved ? 50 : 120;
        g2d.setColor(new Color(0, 0, 0, shadowAlpha));
        g2d.fill(new Ellipse2D.Double(x - size / 2 + 3, y - size / 2 + 3, size, size));

        // Corps de l'incident (cercle de feu)
        g2d.setColor(fireColor);
        g2d.fill(new Ellipse2D.Double(x - size / 2, y - size / 2, size, size));

        // Bordure plus foncée et plus épaisse pour la visibilité
        g2d.setColor(isResolved ? new Color(100, 100, 100, 200) : fireColor.darker());
        g2d.setStroke(new BasicStroke(3)); // Bordure plus épaisse
        g2d.draw(new Ellipse2D.Double(x - size / 2, y - size / 2, size, size));

        if (!isResolved) {
            // Icône de feu (triangle stylisé) - seulement pour incidents actifs
            g2d.setColor(new Color(255, 255, 0, 220)); // Jaune plus opaque
            int[] xPoints = { x, x - size / 4, x + size / 4 };
            int[] yPoints = { y - size / 4, y + size / 4, y + size / 4 };
            g2d.fillPolygon(xPoints, yPoints, 3);

            // Bordure du triangle pour plus de visibilité
            g2d.setColor(new Color(255, 200, 0, 255));
            g2d.setStroke(new BasicStroke(2));
            g2d.drawPolygon(xPoints, yPoints, 3);
        } else {
            // Icône de checkmark pour incidents traités
            g2d.setColor(new Color(100, 200, 100, 200));
            g2d.setStroke(new BasicStroke(3));
            g2d.drawLine(x - size / 4, y, x - size / 8, y + size / 4);
            g2d.drawLine(x - size / 8, y + size / 4, x + size / 4, y - size / 4);
        }

        // ID de l'incident avec fond pour meilleure visibilité
        g2d.setFont(new Font("Arial", Font.BOLD, 12)); // Police plus grande
        FontMetrics fm = g2d.getFontMetrics();
        String id = String.valueOf(incident.getId());
        int textWidth = fm.stringWidth(id);

        // Fond blanc semi-transparent pour l'ID
        g2d.setColor(new Color(255, 255, 255, 180));
        g2d.fillRoundRect(x - textWidth / 2 - 2, y - fm.getHeight() / 2 - 1, textWidth + 4, fm.getHeight() + 2, 3, 3);

        // Bordure de l'ID
        g2d.setColor(new Color(0, 0, 0, 150));
        g2d.setStroke(new BasicStroke(1));
        g2d.drawRoundRect(x - textWidth / 2 - 2, y - fm.getHeight() / 2 - 1, textWidth + 4, fm.getHeight() + 2, 3, 3);

        // Texte de l'ID
        g2d.setColor(isResolved ? new Color(80, 80, 80, 255) : new Color(0, 0, 0, 255));
        g2d.drawString(id, x - textWidth / 2, y + fm.getAscent() / 2 - 1);

        // Debug pour l'incident 9
        if (incident.getId() == 9) {
            System.out.println("🔍 DEBUG Incident #9 - ID dessiné à (" + (x - textWidth / 2) + ", "
                    + (y + fm.getAscent() / 2 - 1) + ")");
        }

        // Label avec détails (seulement si assez zoomé)
        if (scale > 30000) {
            g2d.setColor(Color.BLACK);
            g2d.setFont(new Font("Arial", Font.PLAIN, 11));
            String label = "Incident #" + incident.getId() +
                    " (Gravité " + incident.getGravite() + "/5)";

            // Fond du label
            Rectangle2D bounds = g2d.getFontMetrics().getStringBounds(label, g2d);
            int labelX = x + size / 2 + 8;
            int labelY = y - (int) bounds.getHeight() / 2;

            g2d.setColor(new Color(255, 255, 255, 230));
            g2d.fillRoundRect(labelX - 3, labelY - 2,
                    (int) bounds.getWidth() + 6, (int) bounds.getHeight() + 4, 5, 5);

            g2d.setColor(Color.DARK_GRAY);
            g2d.drawRoundRect(labelX - 3, labelY - 2,
                    (int) bounds.getWidth() + 6, (int) bounds.getHeight() + 4, 5, 5);

            // Texte du label
            g2d.setColor(Color.BLACK);
            g2d.drawString(label, labelX, y + 4);
        }
    }

    // Conversions coordonnées
    private int longitudeToScreen(double longitude) {
        return (int) (getWidth() / 2.0 + (longitude - centerLongitude) * scale);
    }

    private int latitudeToScreen(double latitude) {
        return (int) (getHeight() / 2.0 - (latitude - centerLatitude) * scale);
    }

    private double screenToLongitude(int x) {
        return centerLongitude + (x - getWidth() / 2.0) / scale;
    }

    private double screenToLatitude(int y) {
        return centerLatitude - (y - getHeight() / 2.0) / scale;
    }

    // Méthodes de navigation
    public void pan(double deltaLon, double deltaLat) {
        centerLongitude += deltaLon;
        centerLatitude += deltaLat;
        repaint();
    }

    public void zoom(double factor) {
        scale *= factor;
        scale = Math.max(100, Math.min(1000000, scale)); // Limites beaucoup plus larges
        repaint();
    }

    public void centerOnVehicle(Vehicle vehicle) {
        if (vehicle == null)
            return;

        GeoPoint pos = vehicle.getPosition();
        centerOnLocation(pos.getLongitude(), pos.getLatitude());
    }

    public void centerOnLocation(double longitude, double latitude) {
        centerLongitude = longitude;
        centerLatitude = latitude;

        // Assurer un zoom minimum pour voir la position
        if (scale < 50000) {
            scale = 50000;
        }

        repaint();
    }

    public void centerOnIncident(Incident incident) {
        if (incident == null) {
            System.out.println("❌ DEBUG: centerOnIncident appelé avec incident null");
            return;
        }

        GeoPoint pos = incident.getPosition();
        System.out.println("🎯 DEBUG: Centrage carte sur incident #" + incident.getId() +
                " à (" + pos.getLongitude() + ", " + pos.getLatitude() + ")");

        // Utiliser la même méthode que pour les véhicules
        centerOnLocation(pos.getLongitude(), pos.getLatitude());

        System.out.println("✅ DEBUG: centerOnLocation() appelé pour incident (comme pour véhicules)");
    }

    public void centerOnAllVehicles() {
        if (vehicles.isEmpty())
            return;

        double minLon = Double.MAX_VALUE;
        double maxLon = Double.MIN_VALUE;
        double minLat = Double.MAX_VALUE;
        double maxLat = Double.MIN_VALUE;

        for (Vehicle v : vehicles) {
            double lon = v.getPosition().getLongitude();
            double lat = v.getPosition().getLatitude();

            minLon = Math.min(minLon, lon);
            maxLon = Math.max(maxLon, lon);
            minLat = Math.min(minLat, lat);
            maxLat = Math.max(maxLat, lat);
        }

        // Centrer
        centerLongitude = (minLon + maxLon) / 2.0;
        centerLatitude = (minLat + maxLat) / 2.0;

        // Ajuster le zoom pour voir tous les véhicules
        double lonRange = maxLon - minLon;
        double latRange = maxLat - minLat;

        if (lonRange > 0 || latRange > 0) {
            double maxRange = Math.max(lonRange, latRange);
            if (maxRange > 0) {
                scale = Math.min(getWidth(), getHeight()) / (maxRange * 2.0);
                scale = Math.max(20000, Math.min(150000, scale));
            }
        } else {
            // Si tous les véhicules sont au même endroit
            scale = 50000;
        }

        repaint();
    }

    public boolean isVehicleVisible(Vehicle vehicle) {
        GeoPoint pos = vehicle.getPosition();
        int x = longitudeToScreen(pos.getLongitude());
        int y = latitudeToScreen(pos.getLatitude());

        return x >= -50 && x <= getWidth() + 50 && y >= -50 && y <= getHeight() + 50;
    }

    // Méthodes pour gérer les incidents
    public void addIncident(Incident incident) {
        incidents.add(incident);
        repaint();
    }

    public void removeIncident(int incidentId) {
        incidents.removeIf(incident -> incident.getId() == incidentId);
        repaint();
    }

    public void clearIncidents() {
        incidents.clear();
        repaint();
    }

    public List<Incident> getIncidents() {
        return new ArrayList<>(incidents);
    }

    // Méthodes pour la simulation avec traces
    public void enableTraces(boolean enabled) {
        this.tracesEnabled = enabled;
        if (!enabled) {
            vehicleTraces.clear();
        }
        repaint();
    }

    public void addTracePoint(Vehicle vehicle, GeoPoint point) {
        if (!tracesEnabled)
            return;

        vehicleTraces.computeIfAbsent(vehicle, k -> new ArrayList<>()).add(
                new GeoPoint(point.getLongitude(), point.getLatitude()));

        // Limiter le nombre de points de trace (garder les 500 derniers)
        List<GeoPoint> trace = vehicleTraces.get(vehicle);
        if (trace.size() > 500) {
            trace.remove(0);
        }
    }

    private void drawTraces(Graphics2D g2d) {
        if (!tracesEnabled)
            return;

        for (java.util.Map.Entry<Vehicle, List<GeoPoint>> entry : vehicleTraces.entrySet()) {
            Vehicle vehicle = entry.getKey();
            List<GeoPoint> trace = entry.getValue();

            if (trace.size() < 2)
                continue;

            // Couleur de trace selon le véhicule
            Color traceColor;
            if (vehicle.getDatabaseId() == 1) {
                traceColor = new Color(220, 50, 50, 100); // Rouge semi-transparent
            } else {
                traceColor = new Color(50, 150, 220, 100); // Bleu semi-transparent
            }

            g2d.setColor(traceColor);
            g2d.setStroke(new BasicStroke(3, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));

            // Dessiner la trace comme une ligne continue
            for (int i = 1; i < trace.size(); i++) {
                GeoPoint prev = trace.get(i - 1);
                GeoPoint curr = trace.get(i);

                int x1 = longitudeToScreen(prev.getLongitude());
                int y1 = latitudeToScreen(prev.getLatitude());
                int x2 = longitudeToScreen(curr.getLongitude());
                int y2 = latitudeToScreen(curr.getLatitude());

                // Vérifier si le segment est visible
                if (isLineVisible(x1, y1, x2, y2)) {
                    // Effet de dégradé : plus récent = plus opaque
                    float alpha = (float) i / trace.size();
                    Color segmentColor = new Color(
                            traceColor.getRed(),
                            traceColor.getGreen(),
                            traceColor.getBlue(),
                            (int) (alpha * 150));
                    g2d.setColor(segmentColor);
                    g2d.drawLine(x1, y1, x2, y2);
                }
            }
        }
    }

    private boolean isLineVisible(int x1, int y1, int x2, int y2) {
        int width = getWidth();
        int height = getHeight();

        // Vérification simple : au moins un point visible ou ligne traverse l'écran
        return (x1 >= -50 && x1 <= width + 50 && y1 >= -50 && y1 <= height + 50) ||
                (x2 >= -50 && x2 <= width + 50 && y2 >= -50 && y2 <= height + 50) ||
                (x1 < 0 && x2 > width) || (y1 < 0 && y2 > height);
    }

    /**
     * Dessine une carte simplifiée de Lyon avec les principales routes et repères
     */
    private void drawLyonMap(Graphics2D g2d) {
        // Ne dessiner la carte que si on est assez zoomé sur Lyon
        if (scale < 10000)
            return;

        // Vérifier qu'on est dans la zone de Lyon (approximativement)
        double lyonCenterLon = 4.85;
        double lyonCenterLat = 45.75;
        double mapRadius = 0.2; // Rayon de ~20km

        if (Math.abs(centerLongitude - lyonCenterLon) > mapRadius ||
                Math.abs(centerLatitude - lyonCenterLat) > mapRadius) {
            return; // Trop loin de Lyon
        }

        // Sauvegarder l'état graphique
        Stroke originalStroke = g2d.getStroke();

        // Dessiner les fleuves (Rhône et Saône)
        drawRivers(g2d);

        // Dessiner les principales routes
        drawMajorRoads(g2d);

        // Dessiner les zones importantes
        drawLandmarks(g2d);

        // Restaurer l'état graphique
        g2d.setStroke(originalStroke);
    }

    /**
     * Dessine les fleuves Rhône et Saône
     */
    private void drawRivers(Graphics2D g2d) {
        g2d.setColor(new Color(100, 150, 200, 180)); // Bleu rivière semi-transparent
        g2d.setStroke(new BasicStroke(8, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));

        // Saône (approximative)
        double[][] saone = {
                { 4.827, 45.780 }, { 4.828, 45.770 }, { 4.830, 45.760 },
                { 4.832, 45.750 }, { 4.835, 45.740 }, { 4.837, 45.730 }
        };
        drawPolyline(g2d, saone);

        // Rhône (approximative)
        double[][] rhone = {
                { 4.840, 45.780 }, { 4.845, 45.770 }, { 4.850, 45.760 },
                { 4.855, 45.750 }, { 4.860, 45.740 }, { 4.865, 45.730 }
        };
        drawPolyline(g2d, rhone);

        // Confluence (zone de rencontre)
        int confX = longitudeToScreen(4.818);
        int confY = latitudeToScreen(45.740);
        g2d.setColor(new Color(80, 120, 180, 150));
        g2d.fillOval(confX - 15, confY - 15, 30, 30);
    }

    /**
     * Dessine les principales routes et autoroutes
     */
    private void drawMajorRoads(Graphics2D g2d) {
        // Autoroutes (rouge)
        g2d.setColor(new Color(200, 50, 50, 120));
        g2d.setStroke(new BasicStroke(6, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));

        // A6 (Nord-Sud)
        double[][] a6 = {
                { 4.85, 45.80 }, { 4.85, 45.75 }, { 4.85, 45.70 }
        };
        drawPolyline(g2d, a6);

        // A7 (vers le Sud)
        double[][] a7 = {
                { 4.85, 45.75 }, { 4.87, 45.72 }, { 4.89, 45.70 }
        };
        drawPolyline(g2d, a7);

        // Routes principales (gris)
        g2d.setColor(new Color(120, 120, 120, 100));
        g2d.setStroke(new BasicStroke(4, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));

        // Rocade Est
        double[][] rocadeEst = {
                { 4.90, 45.78 }, { 4.88, 45.76 }, { 4.87, 45.74 }, { 4.88, 45.72 }
        };
        drawPolyline(g2d, rocadeEst);

        // Route vers l'aéroport
        double[][] routeAeroport = {
                { 4.85, 45.75 }, { 4.92, 45.73 }, { 4.95, 45.72 }
        };
        drawPolyline(g2d, routeAeroport);
    }

    /**
     * Dessine les repères et zones importantes
     */
    private void drawLandmarks(Graphics2D g2d) {
        // Vieux Lyon (zone historique)
        g2d.setColor(new Color(150, 100, 50, 80));
        int vieuxLyonX = longitudeToScreen(4.828);
        int vieuxLyonY = latitudeToScreen(45.760);
        g2d.fillRect(vieuxLyonX - 20, vieuxLyonY - 15, 40, 30);

        // Presqu'île (centre-ville)
        g2d.setColor(new Color(100, 100, 150, 80));
        int presquileX = longitudeToScreen(4.835);
        int presquileY = latitudeToScreen(45.760);
        g2d.fillRect(presquileX - 15, presquileY - 25, 30, 50);

        // Part-Dieu (quartier d'affaires)
        g2d.setColor(new Color(80, 80, 80, 100));
        int partDieuX = longitudeToScreen(4.855);
        int partDieuY = latitudeToScreen(45.760);
        g2d.fillRect(partDieuX - 20, partDieuY - 20, 40, 40);

        // Aéroport Saint-Exupéry
        g2d.setColor(new Color(100, 150, 100, 120));
        int aeroX = longitudeToScreen(4.95);
        int aeroY = latitudeToScreen(45.72);
        g2d.fillOval(aeroX - 25, aeroY - 15, 50, 30);

        // Labels des zones (seulement si très zoomé)
        if (scale > 50000) {
            g2d.setColor(new Color(60, 60, 60, 200));
            g2d.setFont(new Font("Arial", Font.BOLD, 11));

            g2d.drawString("Vieux Lyon", vieuxLyonX - 25, vieuxLyonY + 20);
            g2d.drawString("Presqu'île", presquileX - 25, presquileY + 30);
            g2d.drawString("Part-Dieu", partDieuX - 25, partDieuY + 25);
            g2d.drawString("Aéroport", aeroX - 20, aeroY + 20);

            // Fleuves
            g2d.setColor(new Color(50, 100, 150, 180));
            g2d.drawString("Saône", longitudeToScreen(4.825), latitudeToScreen(45.755));
            g2d.drawString("Rhône", longitudeToScreen(4.855), latitudeToScreen(45.755));
        }

        // Casernes (points rouges)
        drawFireStations(g2d);
    }

    /**
     * Dessine les casernes de pompiers.
     * Utilise les coordonnées de la BDD si disponibles, sinon fallback sur quelques
     * positions de Lyon.
     */
    private void drawFireStations(Graphics2D g2d) {
        System.out.println("🔍 DEBUG: drawFireStations appelée - Nombre de casernes: " + fireStations.size());
        
        g2d.setColor(new Color(200, 50, 50, 200));

        if (fireStations.isEmpty()) {
            System.out.println("⚠️ DEBUG: Liste fireStations vide - utilisation du fallback");
            // Fallback : positions approximatives de Lyon
            double[][] defaults = {
                    { 4.819, 45.740 }, // Confluence
                    { 4.850, 45.760 }, // Rochat (Part-Dieu)
                    { 4.835, 45.770 }, // Centre-ville
                    { 4.828, 45.750 }, // Vieux Lyon
                    { 4.870, 45.745 } // Est lyonnais
            };

            for (double[] caserne : defaults) {
                drawFireStationMarker(g2d, caserne[0], caserne[1], "Caserne");
            }
            return;
        }

        System.out.println("✅ DEBUG: Dessin de " + fireStations.size() + " casernes depuis la BDD");
        for (FireStation station : fireStations) {
            GeoPoint pos = station.getPosition();
            System.out.println("🎯 DEBUG: Dessin caserne " + station.getName() + " à (" + pos.getLongitude() + ", " + pos.getLatitude() + ")");
            drawFireStationMarker(g2d, pos.getLongitude(), pos.getLatitude(), station.getName());
        }
    }

    private void drawFireStationMarker(Graphics2D g2d, double longitude, double latitude, String name) {
        int x = longitudeToScreen(longitude);
        int y = latitudeToScreen(latitude);
        
        System.out.println("🎯 DEBUG: Caserne " + name + " - Geo(" + longitude + ", " + latitude + ") -> Screen(" + x + ", " + y + ")");

        // Dessiner un carré rouge PLUS GROS pour la caserne
        g2d.setColor(Color.RED);
        g2d.fillRect(x - 8, y - 8, 16, 16);
        g2d.setColor(Color.BLACK);
        g2d.drawRect(x - 8, y - 8, 16, 16);

        // Croix blanche au centre
        g2d.setColor(Color.WHITE);
        g2d.drawLine(x - 6, y, x + 6, y);
        g2d.drawLine(x, y - 6, x, y + 6);

        // Label toujours visible pour debug
        g2d.setColor(Color.BLACK);
        g2d.setFont(new Font("Arial", Font.BOLD, 12));
        g2d.drawString(name, x + 10, y - 10);
    }

    /**
     * Dessine une polyligne à partir d'un tableau de coordonnées
     */
    private void drawPolyline(Graphics2D g2d, double[][] coordinates) {
        if (coordinates.length < 2)
            return;

        for (int i = 1; i < coordinates.length; i++) {
            int x1 = longitudeToScreen(coordinates[i - 1][0]);
            int y1 = latitudeToScreen(coordinates[i - 1][1]);
            int x2 = longitudeToScreen(coordinates[i][0]);
            int y2 = latitudeToScreen(coordinates[i][1]);

            if (isLineVisible(x1, y1, x2, y2)) {
                g2d.drawLine(x1, y1, x2, y2);
            }
        }
    }
}
// version1