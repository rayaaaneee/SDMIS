package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;

import javax.swing.*;
import java.awt.*;
import java.util.List;

public class MapPanel extends JPanel {

    private final List<Vehicle> vehicles;

    // centre de la vue en coordonnées géographiques (Lyon, France)
    private double centerX = 4.835; // longitude
    private double centerY = 45.765; // latitude

    // zoom : nombre de pixels pour 1 unité géographique
    private double pixelsPerUnit = 20000.0; // zoom modéré pour voir les véhicules

    public MapPanel(List<Vehicle> vehicles) {
        this.vehicles = vehicles;
        setBackground(Color.DARK_GRAY);
    }

    // conversions monde -> écran
    private int worldToScreenX(double wx) {
        return (int) (getWidth() / 2.0 + (wx - centerX) * pixelsPerUnit);
    }

    private int worldToScreenY(double wy) {
        // y vers le haut en monde -> vers le bas en écran
        return (int) (getHeight() / 2.0 - (wy - centerY) * pixelsPerUnit);
    }

    // calcul de la zone visible en coordonnées monde
    private double getWorldLeft() {
        return centerX - getWidth() / (2.0 * pixelsPerUnit);
    }

    private double getWorldRight() {
        return centerX + getWidth() / (2.0 * pixelsPerUnit);
    }

    private double getWorldBottom() {
        return centerY - getHeight() / (2.0 * pixelsPerUnit);
    }

    private double getWorldTop() {
        return centerY + getHeight() / (2.0 * pixelsPerUnit);
    }

    // appelé par les boutons
    public void pan(double dx, double dy) {
        centerX += dx;
        centerY += dy;
        repaint();
    }

    public void zoom(double factor) {
        pixelsPerUnit *= factor;
        if (pixelsPerUnit < 5000) pixelsPerUnit = 5000;     // zoom minimum
        if (pixelsPerUnit > 100000) pixelsPerUnit = 100000; // zoom maximum
        repaint();
    }

    // Centrer la vue sur tous les véhicules
    public void centerOnVehicles() {
        if (vehicles.isEmpty()) return;

        double minLon = Double.MAX_VALUE;
        double maxLon = Double.MIN_VALUE;
        double minLat = Double.MAX_VALUE;
        double maxLat = Double.MIN_VALUE;

        // Trouver les limites de tous les véhicules
        for (Vehicle v : vehicles) {
            double lon = v.getPosition().getLongitude();
            double lat = v.getPosition().getLatitude();
            
            minLon = Math.min(minLon, lon);
            maxLon = Math.max(maxLon, lon);
            minLat = Math.min(minLat, lat);
            maxLat = Math.max(maxLat, lat);
        }

        // Centrer sur le milieu
        centerX = (minLon + maxLon) / 2.0;
        centerY = (minLat + maxLat) / 2.0;

        // Ajuster le zoom pour voir tous les véhicules
        double lonRange = maxLon - minLon;
        double latRange = maxLat - minLat;
        
        if (lonRange > 0 || latRange > 0) {
            double maxRange = Math.max(lonRange, latRange);
            if (maxRange > 0) {
                // Zoom pour voir tous les véhicules avec une marge
                pixelsPerUnit = Math.min(getWidth(), getHeight()) / (maxRange * 2.0);
                pixelsPerUnit = Math.max(5000, Math.min(100000, pixelsPerUnit));
            }
        }

        repaint();
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        if (vehicles == null) return;

        Graphics2D g2d = (Graphics2D) g;
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING,
                RenderingHints.VALUE_ANTIALIAS_ON);

        int w = getWidth();
        int h = getHeight();

        // fond
        g2d.setColor(Color.GRAY);
        g2d.fillRect(0, 0, w, h);

        // dessiner axes X et Y
        drawAxes(g2d);

        // dessiner véhicules
        for (Vehicle v : vehicles) {
            var pos = v.getPosition();
            double longitude = pos.getLongitude();
            double latitude = pos.getLatitude();

            int sx = worldToScreenX(longitude);
            int sy = worldToScreenY(latitude);

            int r = 15;
            // Camion en rouge avec bordure
            g2d.setColor(Color.RED);
            g2d.fillOval(sx - r / 2, sy - r / 2, r, r);
            g2d.setColor(Color.DARK_GRAY);
            g2d.drawOval(sx - r / 2, sy - r / 2, r, r);

            // Label avec ID et coordonnées
            g2d.setColor(Color.WHITE);
            String label = v.getId() + " " + pos.toString();
            g2d.drawString(label, sx + r + 2, sy - 2);
            
            // Affichage de l'ID du véhicule dans le cercle
            g2d.setColor(Color.WHITE);
            String idLabel = String.valueOf(v.getDatabaseId());
            g2d.drawString(idLabel, sx - 3, sy + 3);
        }
    }

    private void drawAxes(Graphics2D g2d) {
        double left = getWorldLeft();
        double right = getWorldRight();
        double bottom = getWorldBottom();
        double top = getWorldTop();

        // Axe Longitude (latitude = 0)
        if (bottom <= 0 && top >= 0) {
            int y0 = worldToScreenY(0);
            g2d.setColor(Color.BLACK);
            g2d.drawLine(0, y0, getWidth(), y0);

            // graduations sur l'axe Longitude (plus fines)
            double xStart = Math.floor(left * 1000) / 1000.0;
            double xEnd = Math.ceil(right * 1000) / 1000.0;
            for (double x = xStart; x <= xEnd; x += 0.001) {
                int sx = worldToScreenX(x);
                g2d.drawLine(sx, y0 - 3, sx, y0 + 3);
                g2d.drawString(String.format("%.3f°", x), sx + 2, y0 - 4);
            }
        }

        // Axe Latitude (longitude = 0)
        if (left <= 0 && right >= 0) {
            int x0 = worldToScreenX(0);
            g2d.setColor(Color.BLACK);
            g2d.drawLine(x0, 0, x0, getHeight());

            // graduations sur l'axe Latitude (plus fines)
            double yStart = Math.floor(bottom * 1000) / 1000.0;
            double yEnd = Math.ceil(top * 1000) / 1000.0;
            for (double y = yStart; y <= yEnd; y += 0.001) {
                int sy = worldToScreenY(y);
                g2d.drawLine(x0 - 3, sy, x0 + 3, sy);
                g2d.drawString(String.format("%.3f°", y), x0 + 4, sy - 2);
            }
        }
    }
}
