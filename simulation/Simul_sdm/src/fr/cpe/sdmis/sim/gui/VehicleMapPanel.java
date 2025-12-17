package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;
import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Incident;

import javax.swing.*;
import java.awt.*;
import java.awt.event.*;
import java.awt.geom.Ellipse2D;
import java.awt.geom.Rectangle2D;
import java.util.List;
import java.util.ArrayList;

public class VehicleMapPanel extends JPanel {
    
    private final List<Vehicle> vehicles;
    private final List<Incident> incidents;
    
    // Vue centrée sur Lyon par défaut
    private double centerLongitude = 4.8378;
    private double centerLatitude = 45.7660;
    private double scale = 100000; // pixels par degré
    
    // Variables pour le glisser-déposer
    private boolean isDragging = false;
    private Point lastMousePoint;
    
    public VehicleMapPanel(List<Vehicle> vehicles) {
        this.vehicles = vehicles;
        this.incidents = new ArrayList<>();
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
                    double deltaLat = deltaY / scale;  // Positif car Y inversé
                    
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
    
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        
        Graphics2D g2d = (Graphics2D) g;
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2d.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        
        drawGrid(g2d);
        drawVehicles(g2d);
        drawIncidents(g2d);
    }
    
    private void drawGrid(Graphics2D g2d) {
        int width = getWidth();
        int height = getHeight();
        
        // Couleur de grille subtile
        g2d.setColor(new Color(200, 220, 240));
        g2d.setStroke(new BasicStroke(1));
        
        // Calculer l'espacement de la grille
        double gridSpacing = 0.001; // 0.001 degré
        if (scale < 50000) gridSpacing = 0.01;
        if (scale < 10000) gridSpacing = 0.1;
        
        // Lignes verticales (longitude)
        double startLon = centerLongitude - width / (2.0 * scale);
        double endLon = centerLongitude + width / (2.0 * scale);
        
        for (double lon = Math.floor(startLon / gridSpacing) * gridSpacing; 
             lon <= endLon; lon += gridSpacing) {
            int x = longitudeToScreen(lon);
            if (x >= 0 && x <= width) {
                g2d.drawLine(x, 0, x, height);
                
                g2d.setColor(new Color(200, 220, 240));
            }
        }
        
        // Lignes horizontales (latitude)
        double startLat = centerLatitude - height / (2.0 * scale);
        double endLat = centerLatitude + height / (2.0 * scale);
        
        for (double lat = Math.floor(startLat / gridSpacing) * gridSpacing; 
             lat <= endLat; lat += gridSpacing) {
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
        if (centerLongitude - width/(2.0*scale) <= 0 && centerLongitude + width/(2.0*scale) >= 0) {
            int x = longitudeToScreen(0);
            g2d.drawLine(x, 0, x, height);
        }
        
        // Axe latitude = 0
        if (centerLatitude - height/(2.0*scale) <= 0 && centerLatitude + height/(2.0*scale) >= 0) {
            int y = latitudeToScreen(0);
            g2d.drawLine(0, y, width, y);
        }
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
        int size = Math.max(16, Math.min(30, (int)(scale / 5000)));
        
        // Couleur différente selon l'ID
        Color vehicleColor;
        if (vehicle.getDatabaseId() == 1) {
            vehicleColor = new Color(220, 50, 50); // Rouge pour TRUCK-1
        } else {
            vehicleColor = new Color(50, 150, 220); // Bleu pour TRUCK-2
        }
        
        // Ombre
        g2d.setColor(new Color(0, 0, 0, 80));
        g2d.fill(new Ellipse2D.Double(x - size/2 + 3, y - size/2 + 3, size, size));
        
        // Corps du véhicule
        g2d.setColor(vehicleColor);
        g2d.fill(new Ellipse2D.Double(x - size/2, y - size/2, size, size));
        
        // Bordure
        g2d.setColor(vehicleColor.darker());
        g2d.setStroke(new BasicStroke(3));
        g2d.draw(new Ellipse2D.Double(x - size/2, y - size/2, size, size));
        
        // ID du véhicule
        g2d.setColor(Color.WHITE);
        g2d.setFont(new Font("Arial", Font.BOLD, Math.max(10, size/2)));
        FontMetrics fm = g2d.getFontMetrics();
        String id = String.valueOf(vehicle.getDatabaseId());
        int textWidth = fm.stringWidth(id);
        g2d.drawString(id, x - textWidth/2, y + fm.getHeight()/4);
        
        // Label avec nom seulement (seulement si assez zoomé)
        if (scale > 30000) {
            g2d.setColor(Color.BLACK);
            g2d.setFont(new Font("Arial", Font.PLAIN, 12));
            String label = vehicle.getId();
            
            // Fond du label
            Rectangle2D bounds = g2d.getFontMetrics().getStringBounds(label, g2d);
            int labelX = x + size/2 + 8;
            int labelY = y - (int)bounds.getHeight()/2;
            
            g2d.setColor(new Color(255, 255, 255, 230));
            g2d.fillRoundRect(labelX - 3, labelY - 2, 
                             (int)bounds.getWidth() + 6, (int)bounds.getHeight() + 4, 5, 5);
            
            g2d.setColor(Color.GRAY);
            g2d.drawRoundRect(labelX - 3, labelY - 2, 
                             (int)bounds.getWidth() + 6, (int)bounds.getHeight() + 4, 5, 5);
            
            // Texte du label
            g2d.setColor(Color.BLACK);
            g2d.drawString(label, labelX, y + 4);
        }
    }
    
    private void drawIncidents(Graphics2D g2d) {
        for (Incident incident : incidents) {
            GeoPoint pos = incident.getPosition();
            int x = longitudeToScreen(pos.getLongitude());
            int y = latitudeToScreen(pos.getLatitude());
            
            // Vérifier si l'incident est visible
            if (x < -50 || x > getWidth() + 50 || y < -50 || y > getHeight() + 50) {
                continue;
            }
            
            // Dessiner l'incident
            drawIncident(g2d, incident, x, y);
        }
    }
    
    private void drawIncident(Graphics2D g2d, Incident incident, int x, int y) {
        // Taille de l'icône selon la gravité
        int size = 16 + (incident.getGravite() * 4); // Plus grave = plus gros
        
        // Couleur selon la gravité
        Color fireColor;
        switch (incident.getGravite()) {
            case 1: fireColor = new Color(255, 165, 0); break;  // Orange clair
            case 2: fireColor = new Color(255, 140, 0); break;  // Orange
            case 3: fireColor = new Color(255, 69, 0); break;   // Rouge-orange
            case 4: fireColor = new Color(220, 20, 60); break;  // Rouge foncé
            case 5: fireColor = new Color(139, 0, 0); break;    // Rouge très foncé
            default: fireColor = new Color(255, 69, 0); break;
        }
        
        // Ombre de l'incident
        g2d.setColor(new Color(0, 0, 0, 100));
        g2d.fill(new Ellipse2D.Double(x - size/2 + 3, y - size/2 + 3, size, size));
        
        // Corps de l'incident (cercle de feu)
        g2d.setColor(fireColor);
        g2d.fill(new Ellipse2D.Double(x - size/2, y - size/2, size, size));
        
        // Bordure plus foncée
        g2d.setColor(fireColor.darker());
        g2d.setStroke(new BasicStroke(2));
        g2d.draw(new Ellipse2D.Double(x - size/2, y - size/2, size, size));
        
        // Icône de feu (triangle stylisé)
        g2d.setColor(Color.YELLOW);
        int[] xPoints = {x, x - size/4, x + size/4};
        int[] yPoints = {y - size/4, y + size/4, y + size/4};
        g2d.fillPolygon(xPoints, yPoints, 3);
        
        // ID de l'incident
        g2d.setColor(Color.WHITE);
        g2d.setFont(new Font("Arial", Font.BOLD, 10));
        FontMetrics fm = g2d.getFontMetrics();
        String id = String.valueOf(incident.getId());
        int textWidth = fm.stringWidth(id);
        g2d.drawString(id, x - textWidth/2, y + 2);
        
        // Label avec détails (seulement si assez zoomé)
        if (scale > 30000) {
            g2d.setColor(Color.BLACK);
            g2d.setFont(new Font("Arial", Font.PLAIN, 11));
            String label = "Incident #" + incident.getId() + 
                          " (Gravité " + incident.getGravite() + "/5)";
            
            // Fond du label
            Rectangle2D bounds = g2d.getFontMetrics().getStringBounds(label, g2d);
            int labelX = x + size/2 + 8;
            int labelY = y - (int)bounds.getHeight()/2;
            
            g2d.setColor(new Color(255, 255, 255, 230));
            g2d.fillRoundRect(labelX - 3, labelY - 2, 
                             (int)bounds.getWidth() + 6, (int)bounds.getHeight() + 4, 5, 5);
            
            g2d.setColor(Color.DARK_GRAY);
            g2d.drawRoundRect(labelX - 3, labelY - 2, 
                             (int)bounds.getWidth() + 6, (int)bounds.getHeight() + 4, 5, 5);
            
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
        if (vehicle == null) return;
        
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
    
    public void centerOnAllVehicles() {
        if (vehicles.isEmpty()) return;
        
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
}
//version1TEST