package fr.cpe.sdmis.sim.gui;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.Point;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.ArrayList; // Import nécessaire
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.awt.Cursor;

import javax.swing.JComponent;
import javax.swing.Timer;

import org.openstreetmap.gui.jmapviewer.Coordinate; 
import org.openstreetmap.gui.jmapviewer.JMapViewer;
import org.openstreetmap.gui.jmapviewer.MapMarkerDot;
import org.openstreetmap.gui.jmapviewer.MapPolygonImpl;
import org.openstreetmap.gui.jmapviewer.interfaces.ICoordinate;
import org.openstreetmap.gui.jmapviewer.interfaces.MapMarker;
import org.openstreetmap.gui.jmapviewer.interfaces.MapPolygon;

import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Incident;
import fr.cpe.sdmis.sim.model.Vehicle;
import fr.cpe.sdmis.sim.model.FireStation;

/**
 * Adaptateur pour utiliser JMapViewer (OpenStreetMap) avec l'interface MapPanel
 * Cette classe nécessite JMapViewer et ne sera compilée que si Maven est
 * utilisé
 */
public class RealMapAdapter implements MapPanel {

    private final JMapViewer mapViewer;
    private final List<Vehicle> vehicles;
    private final List<Incident> incidents;
    private final List<FireStation> fireStations;

    // Marqueurs pour les véhicules, incidents et casernes
    private final Map<Vehicle, MapMarker> vehicleMarkers;
    private final Map<Incident, MapMarker> incidentMarkers;
    private final Map<FireStation, MapMarker> fireStationMarkers;

    // Système de traces
    private boolean tracesEnabled = false;
    private final Map<Vehicle, List<GeoPoint>> vehicleTraces;
    private final Map<Vehicle, List<MapPolygon>> tracePolygons;

    // Timer pour les mises à jour
    private Timer updateTimer;

    public RealMapAdapter(List<Vehicle> vehicles) {
        this.vehicles = vehicles;
        this.incidents = new ArrayList<>();
        this.fireStations = new ArrayList<>();
        this.vehicleMarkers = new ConcurrentHashMap<>();
        this.incidentMarkers = new ConcurrentHashMap<>();
        this.fireStationMarkers = new ConcurrentHashMap<>();
        this.vehicleTraces = new ConcurrentHashMap<>();
        this.tracePolygons = new ConcurrentHashMap<>();

        // Créer le composant JMapViewer
        this.mapViewer = new JMapViewer();

        // Configuration initiale
        setupMapViewer();

        // Ajouter les véhicules initiaux
        updateVehicleMarkers();

        // Centrer sur Lyon
        centerOnLocation(4.8378, 45.7660);
        mapViewer.setZoom(11); // Zoom approprié pour Lyon

        // Timer pour les mises à jour régulières
        setupUpdateTimer();

        System.out.println("Carte OpenStreetMap initialisée avec " + vehicles.size() + " véhicules");
    }

    private void setupMapViewer() {
        // Configuration de base
        mapViewer.setDisplayPosition(new Coordinate(45.7660, 4.8378), 11);
        mapViewer.setScrollWrapEnabled(true);

        // Curseur en forme de croix pour la précision
        mapViewer.setCursor(Cursor.getPredefinedCursor(Cursor.CROSSHAIR_CURSOR));

        // Note : On laisse JMapViewer gérer la navigation par défaut (Clic droit pour bouger)

        // Gestion des contrôles de zoom (Compatibilité versions)
        try {
            mapViewer.setZoomContolsVisible(true);
        } catch (Throwable t) {
            try {
                mapViewer.getClass().getMethod("setZoomControlsVisible", boolean.class).invoke(mapViewer, true);
            } catch (Exception ex) { }
        }
    }

    private void setupUpdateTimer() {
        // Mise à jour toutes les 100ms pour fluidité
        updateTimer = new Timer(100, new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                updateVehicleMarkers();
                updateTraces();
            }
        });
        updateTimer.start();
    }

    private void updateVehicleMarkers() {
        // Supprimer les anciens marqueurs
        for (MapMarker marker : vehicleMarkers.values()) {
            mapViewer.removeMapMarker(marker);
        }
        vehicleMarkers.clear();

        // Ajouter les nouveaux marqueurs
        for (Vehicle vehicle : vehicles) {
            GeoPoint pos = vehicle.getPosition();

            // Couleur selon l'ID du véhicule
            Color vehicleColor;
            if (vehicle.getDatabaseId() == 1) {
                vehicleColor = new Color(220, 50, 50); // Rouge pour TRUCK-1
            } else {
                vehicleColor = new Color(50, 150, 220); // Bleu pour TRUCK-2
            }

            // Créer le marqueur
            VehicleMapMarker marker = new VehicleMapMarker(
                    vehicle,
                    new Coordinate(pos.getLatitude(), pos.getLongitude()),
                    vehicleColor
            );

            vehicleMarkers.put(vehicle, marker);
            mapViewer.addMapMarker(marker);
        }
    }

    private void updateIncidentMarkers() {
        // Supprimer les anciens marqueurs
        for (MapMarker marker : incidentMarkers.values()) {
            mapViewer.removeMapMarker(marker);
        }
        incidentMarkers.clear();

        // Ajouter les nouveaux marqueurs
        for (Incident incident : incidents) {
            GeoPoint pos = incident.getPosition();

            // Couleur selon la gravité et le statut
            Color incidentColor;
            boolean isResolved = "TRAITE".equals(incident.getStatut()) || "TERMINE".equals(incident.getStatut());

            if (isResolved) {
                incidentColor = new Color(150, 150, 150); // Gris pour traités
            } else {
                switch (incident.getGravite()) {
                    case 1:
                        incidentColor = new Color(255, 165, 0);
                        break;  // Orange clair
                    case 2:
                        incidentColor = new Color(255, 140, 0);
                        break;  // Orange
                    case 3:
                        incidentColor = new Color(255, 69, 0);
                        break;   // Rouge-orange
                    case 4:
                        incidentColor = new Color(220, 20, 60);
                        break;  // Rouge foncé
                    case 5:
                        incidentColor = new Color(139, 0, 0);
                        break;    // Rouge très foncé
                    default:
                        incidentColor = new Color(255, 69, 0);
                        break;
                }
            }

            // Créer le marqueur
            IncidentMapMarker marker = new IncidentMapMarker(
                    incident,
                    new Coordinate(pos.getLatitude(), pos.getLongitude()),
                    incidentColor
            );

            incidentMarkers.put(incident, marker);
            mapViewer.addMapMarker(marker);
        }
    }

    private void updateTraces() {
        if (!tracesEnabled) {
            return;
        }

        // Supprimer les anciennes traces
        for (List<MapPolygon> polygons : tracePolygons.values()) {
            for (MapPolygon polygon : polygons) {
                mapViewer.removeMapPolygon(polygon);
            }
        }
        tracePolygons.clear();

        // Dessiner les nouvelles traces
        for (Map.Entry<Vehicle, List<GeoPoint>> entry : vehicleTraces.entrySet()) {
            Vehicle vehicle = entry.getKey();
            List<GeoPoint> trace = entry.getValue();

            if (trace.size() < 2) {
                continue;
            }

            // Couleur de trace selon le véhicule
            Color traceColor;
            if (vehicle.getDatabaseId() == 1) {
                traceColor = new Color(220, 50, 50, 150); // Rouge semi-transparent
            } else {
                traceColor = new Color(50, 150, 220, 150); // Bleu semi-transparent
            }

            // Créer les segments de trace
            List<MapPolygon> segments = new ArrayList<>();
            for (int i = 1; i < trace.size(); i++) {
                GeoPoint prev = trace.get(i - 1);
                GeoPoint curr = trace.get(i);

                // Créer une ligne comme polygone très fin
                List<Coordinate> lineCoords = new ArrayList<>();
                lineCoords.add(new Coordinate(prev.getLatitude(), prev.getLongitude()));
                lineCoords.add(new Coordinate(curr.getLatitude(), curr.getLongitude()));

                MapPolygonImpl segment = new MapPolygonImpl(lineCoords);
                segment.setColor(traceColor);
                segment.setStroke(new BasicStroke(3));

                segments.add(segment);
                mapViewer.addMapPolygon(segment);
            }

            tracePolygons.put(vehicle, segments);
        }
    }

    @Override
    public void centerOnVehicle(Vehicle vehicle) {
        if (vehicle == null) {
            return;
        }

        GeoPoint pos = vehicle.getPosition();
        centerOnLocation(pos.getLongitude(), pos.getLatitude());

        // Zoom approprié pour voir le véhicule
        if (mapViewer.getZoom() < 14) {
            mapViewer.setZoom(14);
        }
    }

    @Override
    public void centerOnLocation(double longitude, double latitude) {
        // CORRECTION API 2.16
        mapViewer.setDisplayPosition(new Coordinate(latitude, longitude), mapViewer.getZoom());
    }

    @Override
    public void centerOnAllVehicles() {
        if (vehicles.isEmpty()) {
            return;
        }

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

        // Centrer sur le point moyen
        double centerLon = (minLon + maxLon) / 2.0;
        double centerLat = (minLat + maxLat) / 2.0;

        // Calculer le zoom approprié
        double lonRange = maxLon - minLon;
        double latRange = maxLat - minLat;
        double maxRange = Math.max(lonRange, latRange);

        int zoom = 15; // Zoom par défaut
        if (maxRange > 0.1) {
            zoom = 10;
        } else if (maxRange > 0.05) {
            zoom = 12;
        } else if (maxRange > 0.01) {
            zoom = 14;
        }

        // CORRECTION API 2.16
        mapViewer.setDisplayPosition(new Coordinate(centerLat, centerLon), zoom);
    }

    @Override
    public void centerOnIncident(Incident incident) {
        if (incident == null) {
            return;
        }

        GeoPoint pos = incident.getPosition();
        // CORRECTION API 2.16
        mapViewer.setDisplayPosition(new Coordinate(pos.getLatitude(), pos.getLongitude()), 15);
    }

    @Override
    public void zoom(double factor) {
        int currentZoom = mapViewer.getZoom();
        int newZoom = factor > 1 ? currentZoom + 1 : currentZoom - 1;
        newZoom = Math.max(1, Math.min(18, newZoom)); // Limites OSM
        mapViewer.setZoom(newZoom);
    }

    @Override
    public void pan(double deltaLon, double deltaLat) {
        // CORRECTION API 2.16 : getPosition() retourne ICoordinate
        ICoordinate center = mapViewer.getPosition();
        double newLat = center.getLat() + deltaLat;
        double newLon = center.getLon() + deltaLon;
        mapViewer.setDisplayPosition(new Coordinate(newLat, newLon), mapViewer.getZoom());
    }

    @Override
    public void addIncident(Incident incident) {
        if (!incidents.contains(incident)) {
            incidents.add(incident);
            updateIncidentMarkers();
        }
    }

    @Override
    public void removeIncident(int incidentId) {
        incidents.removeIf(incident -> incident.getId() == incidentId);
        updateIncidentMarkers();
    }

    @Override
    public void clearIncidents() {
        incidents.clear();
        updateIncidentMarkers();
    }

    @Override
    public List<Incident> getIncidents() {
        return new ArrayList<>(incidents);
    }

    @Override
    public void setFireStations(List<FireStation> stations) {
        fireStations.clear();
        if (stations != null) {
            fireStations.addAll(stations);
        }
        updateFireStationMarkers();
        System.out.println("✅ " + fireStations.size() + " casernes ajoutées à la carte OpenStreetMap");
    }

    private void updateFireStationMarkers() {
        // Supprimer les anciens marqueurs
        for (MapMarker marker : fireStationMarkers.values()) {
            mapViewer.removeMapMarker(marker);
        }
        fireStationMarkers.clear();

        // Ajouter les nouveaux marqueurs
        for (FireStation station : fireStations) {
            GeoPoint pos = station.getPosition();

            // Couleur rouge pour les casernes
            Color stationColor = new Color(200, 50, 50);

            // Créer le marqueur
            FireStationMapMarker marker = new FireStationMapMarker(
                    station,
                    new Coordinate(pos.getLatitude(), pos.getLongitude()),
                    stationColor
            );

            fireStationMarkers.put(station, marker);
            mapViewer.addMapMarker(marker);
        }
    }

    @Override
    public void enableTraces(boolean enabled) {
        this.tracesEnabled = enabled;
        if (!enabled) {
            // Supprimer toutes les traces
            for (List<MapPolygon> polygons : tracePolygons.values()) {
                for (MapPolygon polygon : polygons) {
                    mapViewer.removeMapPolygon(polygon);
                }
            }
            tracePolygons.clear();
            vehicleTraces.clear();
        }
    }

    @Override
    public void addTracePoint(Vehicle vehicle, GeoPoint point) {
        if (!tracesEnabled) {
            return;
        }

        vehicleTraces.computeIfAbsent(vehicle, k -> new ArrayList<>()).add(
                new GeoPoint(point.getLongitude(), point.getLatitude())
        );

        // Limiter le nombre de points de trace
        List<GeoPoint> trace = vehicleTraces.get(vehicle);
        if (trace.size() > 300) { // Moins de points pour éviter la surcharge
            trace.remove(0);
        }
    }

    @Override
    public boolean isVehicleVisible(Vehicle vehicle) {
        // Avec JMapViewer, on considère que tous les véhicules sont "visibles"
        // car la carte gère automatiquement l'affichage
        return true;
    }

    @Override
    public void repaint() {
        mapViewer.repaint();
    }

    @Override
    public JComponent getComponent() {
        return mapViewer;
    }

    @Override
    public GeoPoint getPositionAt(int x, int y) {
        // JMapViewer convertit le point écran en coordonnées
        ICoordinate coord = mapViewer.getPosition(x, y);
        return new GeoPoint(coord.getLon(), coord.getLat());
    }

    /**
     * Nettoyage des ressources
     */
    public void dispose() {
        if (updateTimer != null) {
            updateTimer.stop();
        }
    }

    /**
     * Marqueur personnalisé pour les véhicules
     */
    private static class VehicleMapMarker extends MapMarkerDot {

        private final Vehicle vehicle;

        public VehicleMapMarker(Vehicle vehicle, Coordinate coord, Color color) {
            super(coord);
            this.vehicle = vehicle;
            setColor(color);
            setName("Véhicule " + vehicle.getId());
        }

        public Vehicle getVehicle() {
            return vehicle;
        }

        // CORRECTION API 2.16 : Override paint au lieu de paintIcon
        @Override
        public void paint(Graphics g, Point position, int radius) {
            // Récupérer les coordonnées depuis le Point position fourni
            int x = position.x;
            int y = position.y;

            // Cast vers Graphics2D pour le dessin avancé
            Graphics2D g2 = (Graphics2D) g;

            // Dessiner un cercle plus visible
            int size = 16;

            // Ombre
            g2.setColor(new Color(0, 0, 0, 100));
            g2.fillOval(x - size / 2 + 2, y - size / 2 + 2, size, size);

            // Corps
            g2.setColor(getColor());
            g2.fillOval(x - size / 2, y - size / 2, size, size);

            // Bordure
            g2.setColor(getColor().darker());
            g2.setStroke(new BasicStroke(2));
            g2.drawOval(x - size / 2, y - size / 2, size, size);

            // ID
            g2.setColor(Color.WHITE);
            g2.setFont(g2.getFont().deriveFont(10f));
            String id = String.valueOf(vehicle.getDatabaseId());
            int textWidth = g2.getFontMetrics().stringWidth(id);
            g2.drawString(id, x - textWidth / 2, y + 3);
        }

    }

    /**
     * Marqueur personnalisé pour les incidents
     */
    private static class IncidentMapMarker extends MapMarkerDot {

        private final Incident incident;

        public IncidentMapMarker(Incident incident, Coordinate coord, Color color) {
            super(coord);
            this.incident = incident;
            setColor(color);
            setName("Incident #" + incident.getId() + " (Gravité " + incident.getGravite() + "/5)");
        }

        public Incident getIncident() {
            return incident;
        }

        // CORRECTION API 2.16 : Override paint au lieu de paintIcon
        @Override
        public void paint(Graphics g, Point position, int radius) {
            int x = position.x;
            int y = position.y;
            Graphics2D g2 = (Graphics2D) g;

            boolean isResolved = "TRAITE".equals(incident.getStatut()) || "TERMINE".equals(incident.getStatut());
            int size = 14 + (incident.getGravite() * 2);

            // Ombre
            int shadowAlpha = isResolved ? 50 : 100;
            g2.setColor(new Color(0, 0, 0, shadowAlpha));
            g2.fillOval(x - size / 2 + 2, y - size / 2 + 2, size, size);

            // Corps
            g2.setColor(getColor());
            g2.fillOval(x - size / 2, y - size / 2, size, size);

            // Bordure
            g2.setColor(getColor().darker());
            g2.setStroke(new BasicStroke(2));
            g2.drawOval(x - size / 2, y - size / 2, size, size);

            if (!isResolved) {
                // Icône de feu (triangle)
                g2.setColor(Color.YELLOW);
                int[] xPoints = {x, x - size / 4, x + size / 4};
                int[] yPoints = {y - size / 4, y + size / 4, y + size / 4};
                g2.fillPolygon(xPoints, yPoints, 3);
            } else {
                // Checkmark pour incidents traités
                g2.setColor(new Color(100, 200, 100));
                g2.setStroke(new BasicStroke(2));
                g2.drawLine(x - size / 4, y, x - size / 8, y + size / 4);
                g2.drawLine(x - size / 8, y + size / 4, x + size / 4, y - size / 4);
            }
        }
        
    }

    /**
     * Marqueur personnalisé pour les casernes
     */
    private static class FireStationMapMarker extends MapMarkerDot {

        private final FireStation station;

        public FireStationMapMarker(FireStation station, Coordinate coord, Color color) {
            super(coord);
            this.station = station;
            setColor(color);
            setName("Caserne: " + station.getName());
        }

        public FireStation getStation() {
            return station;
        }

        @Override
        public void paint(Graphics g, Point position, int radius) {
            int x = position.x;
            int y = position.y;
            Graphics2D g2 = (Graphics2D) g;

            int size = 20; // Taille plus grande pour les casernes

            // Ombre
            g2.setColor(new Color(0, 0, 0, 100));
            g2.fillRect(x - size / 2 + 2, y - size / 2 + 2, size, size);

            // Corps (carré rouge)
            g2.setColor(getColor());
            g2.fillRect(x - size / 2, y - size / 2, size, size);

            // Bordure noire
            g2.setColor(Color.BLACK);
            g2.setStroke(new BasicStroke(2));
            g2.drawRect(x - size / 2, y - size / 2, size, size);

            // Croix blanche au centre
            g2.setColor(Color.WHITE);
            g2.setStroke(new BasicStroke(3));
            g2.drawLine(x - size / 3, y, x + size / 3, y);
            g2.drawLine(x, y - size / 3, x, y + size / 3);

            // Nom de la caserne (si assez zoomé)
            if (radius > 8) { // Afficher le nom si assez zoomé
                g2.setColor(Color.BLACK);
                g2.setFont(g2.getFont().deriveFont(10f));
                String name = station.getName();
                if (name.length() > 15) {
                    name = name.substring(0, 12) + "...";
                }
                int textWidth = g2.getFontMetrics().stringWidth(name);
                g2.drawString(name, x - textWidth / 2, y + size / 2 + 12);
            }
        }
    }
}
