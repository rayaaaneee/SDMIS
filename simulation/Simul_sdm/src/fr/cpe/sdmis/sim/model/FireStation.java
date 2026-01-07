package fr.cpe.sdmis.sim.model;

public class FireStation {
    private final int id;
    private final String name;
    private final GeoPoint position;
    private final int capacity;

    public FireStation(int id, String name, double latitude, double longitude, int capacity) {
        this.id = id;
        this.name = name;
        this.position = new GeoPoint(longitude, latitude);
        this.capacity = capacity;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public GeoPoint getPosition() {
        return position;
    }

    public int getCapacity() {
        return capacity;
    }
}
