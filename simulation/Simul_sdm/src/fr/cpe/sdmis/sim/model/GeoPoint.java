package fr.cpe.sdmis.sim.model;

/**
 * Position géographique (longitude, latitude)
 */
public class GeoPoint {
    private double longitude;
    private double latitude;

    public GeoPoint(double longitude, double latitude) {
        this.longitude = longitude;
        this.latitude = latitude;
    }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    // Méthodes de compatibilité pour l'affichage (longitude = X, latitude = Y)
    public double getX() { return longitude; }
    public double getY() { return latitude; }

    @Override
    public String toString() {
        return String.format("(%.6f°, %.6f°)", longitude, latitude);
    }
}
