package fr.cpe.sdmis.sim.model;

import java.util.List;
import java.util.ArrayList;

/**
 * Représente une route calculée par Google Maps
 * Contient les waypoints à suivre pour atteindre un incident
 */
public class Route {
    private final int vehicleId;
    private final int incidentId;
    private final List<GeoPoint> waypoints;
    private final int distanceMeters;
    private final int durationSeconds;
    
    public Route(int vehicleId, int incidentId, List<GeoPoint> waypoints, int distanceMeters, int durationSeconds) {
        this.vehicleId = vehicleId;
        this.incidentId = incidentId;
        this.waypoints = waypoints;
        this.distanceMeters = distanceMeters;
        this.durationSeconds = durationSeconds;
    }
    
    public int getVehicleId() { 
        return vehicleId; 
    }
    
    public int getIncidentId() { 
        return incidentId; 
    }
    
    public List<GeoPoint> getWaypoints() { 
        return new ArrayList<>(waypoints); // Copie défensive
    }
    
    public int getDistanceMeters() { 
        return distanceMeters; 
    }
    
    public int getDurationSeconds() { 
        return durationSeconds; 
    }
    
    public double getDistanceKm() {
        return distanceMeters / 1000.0;
    }
    
    public double getDurationMinutes() {
        return durationSeconds / 60.0;
    }
    
    @Override
    public String toString() {
        return String.format("Route[vehicleId=%d, incidentId=%d, waypoints=%d, distance=%.2fkm, duration=%.1fmin]",
            vehicleId, incidentId, waypoints.size(), getDistanceKm(), getDurationMinutes());
    }
}
