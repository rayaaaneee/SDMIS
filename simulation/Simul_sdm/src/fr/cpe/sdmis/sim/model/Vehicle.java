package fr.cpe.sdmis.sim.model;

import fr.cpe.sdmis.sim.api.ApiClient;

public class Vehicle {
    // Identifiants
    private final String id;
    private final int databaseId; // ID dans la base de données
    private GeoPoint position;
    
    // Informations détaillées du véhicule
    private String immatriculation;
    private String nomRadio;
    private String statut;
    private boolean disponibilite;
    
    // Caractéristiques techniques
    private int capaciteEau; // en litres
    private int porteeEchelle; // en mètres (0 si pas d'échelle)
    private boolean estMedicalise;
    private int placesAssis;
    private double hauteur; // en mètres
    private double poids; // en tonnes
    
    // Caserne d'origine
    private String caserneNom;
    private int caserneId;

    // Constructeur simple (pour compatibilité)
    public Vehicle(String id, int databaseId, GeoPoint position) {
        this.id = id;
        this.databaseId = databaseId;
        this.position = position;
        
        // Valeurs par défaut
        this.immatriculation = "";
        this.nomRadio = id;
        this.statut = "CASERNE";
        this.disponibilite = true;
        this.capaciteEau = 0;
        this.porteeEchelle = 0;
        this.estMedicalise = false;
        this.placesAssis = 4;
        this.hauteur = 3.5;
        this.poids = 12.0;
        this.caserneNom = "Caserne Inconnue";
        this.caserneId = 0;
    }
    
    // Constructeur complet avec toutes les informations
    public Vehicle(String id, int databaseId, GeoPoint position,
                   String immatriculation, String nomRadio, String statut, boolean disponibilite,
                   int capaciteEau, int porteeEchelle, boolean estMedicalise, int placesAssis,
                   double hauteur, double poids, String caserneNom, int caserneId) {
        this.id = id;
        this.databaseId = databaseId;
        this.position = position;
        this.immatriculation = immatriculation;
        this.nomRadio = nomRadio;
        this.statut = statut;
        this.disponibilite = disponibilite;
        this.capaciteEau = capaciteEau;
        this.porteeEchelle = porteeEchelle;
        this.estMedicalise = estMedicalise;
        this.placesAssis = placesAssis;
        this.hauteur = hauteur;
        this.poids = poids;
        this.caserneNom = caserneNom;
        this.caserneId = caserneId;
    }

    // Getters de base
    public String getId() { return id; }
    public int getDatabaseId() { return databaseId; }
    public GeoPoint getPosition() { return position; }
    
    // Getters pour les informations détaillées
    public String getImmatriculation() { return immatriculation; }
    public String getNomRadio() { return nomRadio; }
    public String getStatut() { return statut; }
    public boolean isDisponible() { return disponibilite; }
    
    // Getters pour les caractéristiques techniques
    public int getCapaciteEau() { return capaciteEau; }
    public int getPorteeEchelle() { return porteeEchelle; }
    public boolean isEstMedicalise() { return estMedicalise; }
    public int getPlacesAssis() { return placesAssis; }
    public double getHauteur() { return hauteur; }
    public double getPoids() { return poids; }
    
    // Getters pour la caserne
    public String getCaserneNom() { return caserneNom; }
    public int getCaserneId() { return caserneId; }
    
    // Setters pour mise à jour
    public void setStatut(String statut) { this.statut = statut; }
    public void setDisponibilite(boolean disponibilite) { this.disponibilite = disponibilite; }
    
    // Méthodes utilitaires
    public boolean hasEchelle() { return porteeEchelle > 0; }
    public boolean canCarryWater() { return capaciteEau > 0; }
    
    /**
     * Retourne une description complète du véhicule
     */
    public String getDetailedDescription() {
        StringBuilder desc = new StringBuilder();
        desc.append(nomRadio).append(" (").append(immatriculation).append(")\n");
        desc.append("Statut: ").append(statut).append(" - ");
        desc.append(disponibilite ? "Disponible" : "Indisponible").append("\n");
        desc.append("Caserne: ").append(caserneNom).append("\n");
        
        if (capaciteEau > 0) {
            desc.append("Eau: ").append(capaciteEau).append("L ");
        }
        if (porteeEchelle > 0) {
            desc.append("Échelle: ").append(porteeEchelle).append("m ");
        }
        if (estMedicalise) {
            desc.append("Médicalisé ");
        }
        desc.append("\n");
        desc.append("Places: ").append(placesAssis);
        desc.append(" - Poids: ").append(poids).append("t");
        desc.append(" - Hauteur: ").append(hauteur).append("m");
        
        return desc.toString();
    }
    
    /**
     * Retourne le type de véhicule basé sur ses caractéristiques
     */
    public String getVehicleType() {
        if (capaciteEau > 5000) {
            return "Fourgon Pompe Tonne (FPT)";
        } else if (capaciteEau > 2000) {
            return "Camion Citerne Rural (CCR)";
        } else if (porteeEchelle > 20) {
            return "Échelle Pivotante Automatique (EPA)";
        } else if (estMedicalise) {
            return "Véhicule de Secours et d'Assistance aux Victimes (VSAV)";
        } else if (capaciteEau > 0) {
            return "Véhicule Léger Mousse (VLM)";
        } else {
            return "Véhicule de Liaison (VL)";
        }
    }

    public void setPosition(double longitude, double latitude) {
        setPosition(longitude, latitude, true);
    }
    
    public void setPosition(double longitude, double latitude, boolean sendToAPI) {
        this.position = new GeoPoint(longitude, latitude);
        
        if (sendToAPI) {
            // Envoyer la nouvelle position à l'API
            ApiClient.updateVehiclePosition(databaseId, latitude, longitude);
            System.out.println("Position mise à jour pour " + id + 
                             ": " + longitude + "°, " + latitude + "°");
        }
    }

    // Méthodes de compatibilité pour l'interface
    public void setPositionXY(double x, double y) {
        setPosition(x, y); // x = longitude, y = latitude
    }

    @Override
    public String toString() {
        // utilisé dans la combo - afficher le nom radio et l'immatriculation
        return nomRadio + " (" + immatriculation + ")";
    }
}
