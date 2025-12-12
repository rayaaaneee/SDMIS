package fr.cpe.sdmis.sim.model;

/**
 * Modèle d'incident pour l'affichage sur la carte
 */
public class Incident {
    private final int id;
    private final String type;
    private final GeoPoint position;
    private int gravite;
    private String statut;
    
    public Incident(int id, String type, GeoPoint position, int gravite, String statut) {
        this.id = id;
        this.type = type;
        this.position = position;
        this.gravite = gravite;
        this.statut = statut;
    }
    
    public int getId() { return id; }
    public String getType() { return type; }
    public GeoPoint getPosition() { return position; }
    public int getGravite() { return gravite; }
    public void setGravite(int gravite) { this.gravite = gravite; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    
    @Override
    public String toString() {
        return "Incident #" + id + " - Gravité " + gravite;
    }
}