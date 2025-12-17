package fr.cpe.sdmis.sim.model;

import fr.cpe.sdmis.sim.api.ApiClient;

public class Vehicle {
    private final String id;
    private final int databaseId; // ID dans la base de données
    private GeoPoint position;

    public Vehicle(String id, int databaseId, GeoPoint position) {
        this.id = id;
        this.databaseId = databaseId;
        this.position = position;
    }

    public String getId() { return id; }
    public int getDatabaseId() { return databaseId; }

    public GeoPoint getPosition() { return position; }

    public void setPosition(double longitude, double latitude) {
        this.position = new GeoPoint(longitude, latitude);
        
        // Envoyer la nouvelle position à l'API
        ApiClient.updateVehiclePosition(databaseId, latitude, longitude);
        System.out.println("Position mise à jour pour " + id + 
                         ": " + longitude + "°, " + latitude + "°");
    }

    // Méthodes de compatibilité pour l'interface
    public void setPositionXY(double x, double y) {
        setPosition(x, y); // x = longitude, y = latitude
    }

    @Override
    public String toString() {
        // utilisé dans la combo
        return id;
    }
}
