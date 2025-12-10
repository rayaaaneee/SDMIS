package fr.cpe.sdmis.sim.model;

public class Vehicle {
    private final String id;
    private GeoPoint position;

    public Vehicle(String id, GeoPoint position) {
        this.id = id;
        this.position = position;
    }

    public String getId() { return id; }

    public GeoPoint getPosition() { return position; }

    public void setPosition(double x, double y) {
        this.position = new GeoPoint(x, y);
    }

    @Override
    public String toString() {
        // utilisé dans la combo
        return id;
    }
}
