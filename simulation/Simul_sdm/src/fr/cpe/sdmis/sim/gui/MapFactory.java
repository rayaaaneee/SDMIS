package fr.cpe.sdmis.sim.gui;

import fr.cpe.sdmis.sim.model.Vehicle;
import java.util.List;

/**
 * Factory pour créer le bon type de carte selon les dépendances disponibles
 */
public class MapFactory {
    
    /**
     * Crée une carte en essayant d'abord OpenStreetMap, puis fallback vers carte simple
     */
    public static MapPanel createMapPanel(List<Vehicle> vehicles) {
        try {
            // Essayer d'abord la carte OpenStreetMap
            return createRealMapPanel(vehicles);
        } catch (Exception e) {
            // Fallback vers la carte simple
            System.out.println("⚠️ OpenStreetMap non disponible: " + e.getMessage());
            System.out.println("📍 Utilisation de la carte simple (compatible partout)");
            return new SimpleMapAdapter(vehicles);
        }
    }
    
    /**
     * Force l'utilisation de la carte simple
     */
    public static MapPanel createSimpleMapPanel(List<Vehicle> vehicles) {
        System.out.println("📍 Utilisation forcée de la carte simple");
        return new SimpleMapAdapter(vehicles);
    }
    
    /**
     * Force l'utilisation de la carte OpenStreetMap
     */
    public static MapPanel createRealMapPanel(List<Vehicle> vehicles) throws Exception {
        try {
            // Vérifier que JMapViewer est disponible
            Class.forName("org.openstreetmap.gui.jmapviewer.JMapViewer");
            
            // Charger RealMapAdapter par réflexion
            Class<?> realMapClass = Class.forName("fr.cpe.sdmis.sim.gui.RealMapAdapter");
            java.lang.reflect.Constructor<?> constructor = realMapClass.getConstructor(List.class);
            MapPanel mapPanel = (MapPanel) constructor.newInstance(vehicles);
            
            System.out.println("🗺️ Utilisation de la carte OpenStreetMap (JMapViewer)");
            return mapPanel;
        } catch (ClassNotFoundException e) {
            throw new Exception("JMapViewer ou RealMapAdapter non trouvé - compilez avec Maven pour l'activer");
        } catch (Exception e) {
            throw new Exception("Erreur lors du chargement de la carte OpenStreetMap: " + e.getMessage());
        }
    }
}