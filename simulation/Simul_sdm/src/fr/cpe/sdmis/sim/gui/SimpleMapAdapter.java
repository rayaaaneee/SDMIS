package fr.cpe.sdmis.sim.gui;

import java.util.List;

import javax.swing.JComponent;

import fr.cpe.sdmis.sim.model.FireStation;
import fr.cpe.sdmis.sim.model.GeoPoint;
import fr.cpe.sdmis.sim.model.Incident;
import fr.cpe.sdmis.sim.model.Vehicle;

/**
 * Adaptateur pour utiliser VehicleMapPanel avec l'interface MapPanel
 */
public class SimpleMapAdapter implements MapPanel {

    private final VehicleMapPanel vehicleMapPanel;

    public SimpleMapAdapter(List<Vehicle> vehicles) {
        this.vehicleMapPanel = new VehicleMapPanel(vehicles);
    }

    @Override
    public void centerOnVehicle(Vehicle vehicle) {
        vehicleMapPanel.centerOnVehicle(vehicle);
    }

    @Override
    public void centerOnLocation(double longitude, double latitude) {
        vehicleMapPanel.centerOnLocation(longitude, latitude);
    }

    @Override
    public void centerOnAllVehicles() {
        vehicleMapPanel.centerOnAllVehicles();
    }

    @Override
    public void centerOnIncident(Incident incident) {
        vehicleMapPanel.centerOnIncident(incident);
    }

    @Override
    public void zoom(double factor) {
        vehicleMapPanel.zoom(factor);
    }

    @Override
    public void pan(double deltaLon, double deltaLat) {
        vehicleMapPanel.pan(deltaLon, deltaLat);
    }

    @Override
    public void addIncident(Incident incident) {
        vehicleMapPanel.addIncident(incident);
    }

    @Override
    public void removeIncident(int incidentId) {
        vehicleMapPanel.removeIncident(incidentId);
    }

    @Override
    public void clearIncidents() {
        vehicleMapPanel.clearIncidents();
    }

    @Override
    public List<Incident> getIncidents() {
        return vehicleMapPanel.getIncidents();
    }

    @Override
    public void enableTraces(boolean enabled) {
        vehicleMapPanel.enableTraces(enabled);
    }

    @Override
    public void addTracePoint(Vehicle vehicle, GeoPoint point) {
        vehicleMapPanel.addTracePoint(vehicle, point);
    }

    @Override
    public void setFireStations(List<FireStation> stations) {
        vehicleMapPanel.setFireStations(stations);
    }

    @Override
    public boolean isVehicleVisible(Vehicle vehicle) {
        return vehicleMapPanel.isVehicleVisible(vehicle);
    }

    @Override
    public void repaint() {
        vehicleMapPanel.repaint();
    }

    @Override
    public JComponent getComponent() {
        return vehicleMapPanel;
    }

    @Override
    public GeoPoint getPositionAt(int x, int y) {
        // Version simplifiée (pas précise, mais permet de compiler)
        return new GeoPoint(4.8357, 45.7640);
    }
}
