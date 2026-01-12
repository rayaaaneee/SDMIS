package fr.cpe.sdmis.sim.rabbitmq;

import com.google.gson.Gson;
import com.rabbitmq.client.Channel;
import com.rabbitmq.client.Connection;
import com.rabbitmq.client.ConnectionFactory;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeoutException;

/**
 * Publisher RabbitMQ pour envoyer des messages dans les queues SDMIS
 * Configuration via variables d'environnement (avec fallback localhost pour
 * dev)
 */
public class RabbitMQPublisher {

    // Configuration via variables d'environnement avec valeurs par défaut
    private static final String RABBITMQ_HOST = getEnvOrDefault("RABBITMQ_HOST", "localhost");
    private static final int RABBITMQ_PORT = Integer.parseInt(getEnvOrDefault("RABBITMQ_PORT", "5672"));
    private static final String RABBITMQ_USER = getEnvOrDefault("RABBITMQ_USER", "admin");
    private static final String RABBITMQ_PASSWORD = getEnvOrDefault("RABBITMQ_PASSWORD", "admin");
    private static final String INCIDENT_QUEUE = getEnvOrDefault("RABBITMQ_QUEUE", "incidents.in");

    private final ConnectionFactory factory;
    private final Gson gson;

    /**
     * Récupère une variable d'environnement avec valeur par défaut
     */
    private static String getEnvOrDefault(String key, String defaultValue) {
        String value = System.getenv(key);
        return (value != null && !value.isEmpty()) ? value : defaultValue;
    }

    public RabbitMQPublisher() {
        this.factory = new ConnectionFactory();
        this.factory.setHost(RABBITMQ_HOST);
        this.factory.setPort(RABBITMQ_PORT);
        this.factory.setUsername(RABBITMQ_USER);
        this.factory.setPassword(RABBITMQ_PASSWORD);
        this.gson = new Gson();

        System.out.println("[RabbitMQ] Connecting to " + RABBITMQ_HOST + ":" + RABBITMQ_PORT + " as " + RABBITMQ_USER);
    }

    /**
     * Publie un incident dans la queue RabbitMQ
     * 
     * @param type      Type d'incident (ex: "fire", "building_fire")
     * @param latitude  Latitude de l'incident
     * @param longitude Longitude de l'incident
     * @param gravite   Gravité de 1 à 5
     * @param statut    Statut (ex: "NEW", "EN_COURS", "TERMINE")
     * @return true si succès, false sinon
     */
    public boolean publishIncident(String type, double latitude, double longitude, int gravite, String statut) {
        try (Connection connection = factory.newConnection();
                Channel channel = connection.createChannel()) {

            // Déclarer la queue (au cas où elle n'existe pas encore)
            channel.queueDeclare(INCIDENT_QUEUE, true, false, false, null);

            // Créer l'objet IncidentMessage conforme au DTO côté API
            IncidentMessage incident = new IncidentMessage();
            incident.type = mapTypeToSimpleName(type); // Mapper vers "fire" ou "building_fire"
            incident.latitude = latitude;
            incident.longitude = longitude;
            incident.gravite = gravite;
            incident.statut = statut;

            // Sérialiser en JSON
            String json = gson.toJson(incident);

            // Publier dans la queue
            channel.basicPublish("", INCIDENT_QUEUE, null, json.getBytes(StandardCharsets.UTF_8));

            System.out.println("✅ [RABBIT] Incident publié dans la queue: " + json);
            return true;

        } catch (IOException | TimeoutException e) {
            System.err.println("❌ [RABBIT] Erreur de publication: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Publie un incident avec mise à jour (avec ID)
     * 
     * @param id        ID de l'incident existant
     * @param type      Type d'incident
     * @param latitude  Latitude
     * @param longitude Longitude
     * @param gravite   Gravité
     * @param statut    Statut
     * @return true si succès, false sinon
     */
    public boolean publishIncidentUpdate(int id, String type, double latitude, double longitude, int gravite,
            String statut) {
        try (Connection connection = factory.newConnection();
                Channel channel = connection.createChannel()) {

            channel.queueDeclare(INCIDENT_QUEUE, true, false, false, null);

            IncidentMessage incident = new IncidentMessage();
            incident.id = id;
            incident.type = mapTypeToSimpleName(type);
            incident.latitude = latitude;
            incident.longitude = longitude;
            incident.gravite = gravite;
            incident.statut = statut;

            String json = gson.toJson(incident);
            channel.basicPublish("", INCIDENT_QUEUE, null, json.getBytes(StandardCharsets.UTF_8));

            System.out.println("✅ [RABBIT] Mise à jour incident publiée: " + json);
            return true;

        } catch (IOException | TimeoutException e) {
            System.err.println("❌ [RABBIT] Erreur de mise à jour: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Mapper les types de la BDD vers les types simples utilisés par le front
     * Conforme aux types attendus dans useIncidents.ts et mapIcons.ts
     */
    private String mapTypeToSimpleName(String bdType) {
        if (bdType == null)
            return "fire";

        String lower = bdType.toLowerCase();

        // Mapping vers les types reconnus par le front
        if (lower.contains("appartement") || lower.contains("building") || lower.contains("immeuble")) {
            return "building_fire";
        }
        if (lower.contains("feu") || lower.contains("incendie") || lower.contains("fire")) {
            return "fire";
        }

        // Par défaut
        return "fire";
    }

    /**
     * DTO correspondant au modèle IncidentMessage.kt côté API
     */
    private static class IncidentMessage {
        Integer id;
        String type;
        Double latitude;
        Double longitude;
        Integer gravite;
        String statut;
    }
}
