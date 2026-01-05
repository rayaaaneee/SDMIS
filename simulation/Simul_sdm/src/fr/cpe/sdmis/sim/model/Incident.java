package fr.cpe.sdmis.sim.model;

/**
 * Modèle d'incident pour l'affichage sur la carte
 */
public class Incident {
    private final int id;
    private final String type;
    private GeoPoint position; // Retiré final pour permettre la modification
    private int gravite;
    private String statut;
    private String description;
    
    public Incident(int id, String type, GeoPoint position, int gravite, String statut) {
        this(id, type, position, gravite, statut, null);
    }
    
    public Incident(int id, String type, GeoPoint position, int gravite, String statut, String description) {
        this.id = id;
        this.type = type;
        this.position = position;
        this.gravite = gravite;
        this.statut = statut;
        this.description = description;
    }
    
    public int getId() { return id; }
    public String getType() { return type; }
    public GeoPoint getPosition() { return position; }
    public int getGravite() { return gravite; }
    public void setGravite(int gravite) { this.gravite = gravite; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    // Méthode pour modifier la position
    public void setPosition(GeoPoint newPosition) { 
        this.position = newPosition; 
    }
    
    @Override
    public String toString() {
        return "Incident #" + id + " - Gravité " + gravite;
    }
}