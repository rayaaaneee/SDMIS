package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;

import javax.swing.*;
import java.awt.*;
import java.util.List;

public class MapPanel extends JPanel {

    private final List<Vehicle> vehicles;

    // centre de la vue en coordonnées monde
    private double centerX = 1.5;
    private double centerY = 1.5;

    // zoom : nombre de pixels pour 1 unité monde
    private double pixelsPerUnit = 80.0; // augmente = zoom avant, diminue = zoom arrière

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
        if (pixelsPerUnit < 10) pixelsPerUnit = 10;
        if (pixelsPerUnit > 400) pixelsPerUnit = 400;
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
            double x = pos.getX();
            double y = pos.getY();

            int sx = worldToScreenX(x);
            int sy = worldToScreenY(y);

            int r = 12;
            g2d.setColor(Color.RED);
            g2d.fillOval(sx - r / 2, sy - r / 2, r, r);

            g2d.setColor(Color.WHITE);
            String label = v.getId() + " " + pos.toString();
            g2d.drawString(label, sx + r, sy);
        }
    }

    private void drawAxes(Graphics2D g2d) {
        double left = getWorldLeft();
        double right = getWorldRight();
        double bottom = getWorldBottom();
        double top = getWorldTop();

        // Axe X (y = 0)
        if (bottom <= 0 && top >= 0) {
            int y0 = worldToScreenY(0);
            g2d.setColor(Color.BLACK);
            g2d.drawLine(0, y0, getWidth(), y0);

            // graduations sur l'axe X
            int xStart = (int) Math.floor(left);
            int xEnd = (int) Math.ceil(right);
            for (int x = xStart; x <= xEnd; x++) {
                int sx = worldToScreenX(x);
                g2d.drawLine(sx, y0 - 3, sx, y0 + 3);
                g2d.drawString(Integer.toString(x), sx + 2, y0 - 4);
            }
        }

        // Axe Y (x = 0)
        if (left <= 0 && right >= 0) {
            int x0 = worldToScreenX(0);
            g2d.setColor(Color.BLACK);
            g2d.drawLine(x0, 0, x0, getHeight());

            // graduations sur l'axe Y
            int yStart = (int) Math.floor(bottom);
            int yEnd = (int) Math.ceil(top);
            for (int y = yStart; y <= yEnd; y++) {
                int sy = worldToScreenY(y);
                g2d.drawLine(x0 - 3, sy, x0 + 3, sy);
                g2d.drawString(Integer.toString(y), x0 + 4, sy - 2);
            }
        }
    }
}
