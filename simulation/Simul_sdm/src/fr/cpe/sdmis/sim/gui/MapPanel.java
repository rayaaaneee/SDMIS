package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;
import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Incident;
import fr.cpe.sdmis.sim.model.FireStation;
import javax.swing.JComponent;
import java.util.List;

/**
 * Interface commune pour les panneaux de carte
 * Permet de basculer entre carte simple et carte OpenStreetMap
 */
public interface MapPanel {

    // Méthodes de navigation
    void centerOnVehicle(Vehicle vehicle);

    void centerOnLocation(double longitude, double latitude);

    void centerOnAllVehicles();

    void centerOnIncident(Incident incident);

    void zoom(double factor);

    void pan(double deltaLon, double deltaLat);

    // Gestion des incidents
    void addIncident(Incident incident);

    void removeIncident(int incidentId);

    void clearIncidents();

    List<Incident> getIncidents();

    // Points fixes (casernes)
    default void setFireStations(List<FireStation> stations) {
        // Optionnel pour les implémentations simples
    }

    // Gestion des traces (pour simulation)
    void enableTraces(boolean enabled);

    void addTracePoint(Vehicle vehicle, GeoPoint point);

    // Méthodes utilitaires
    boolean isVehicleVisible(Vehicle vehicle);

    void repaint();

    // Conversion vers JComponent pour l'affichage
    JComponent getComponent();
}