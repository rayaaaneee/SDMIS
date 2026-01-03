package com.microbit;

import java.util.Random;

/**
 * Test GPS - Simule l'envoi de positions GPS (latitude, longitude)
 * vers micro:bit #1, qui les transmet via radio à micro:bit #2
 */
public class TestGPS {

    public static void main(String[] args) {
        String portName = "COM6"; // Port du micro:bit #1

        System.out.println("=== TEST GPS - Simulation de positions ===");
        System.out.println("Port: " + portName);
        System.out.println();

        MicrobitLink microbit = null;
        try {
            microbit = new MicrobitLink(portName);
            System.out.println("Connexion établie avec le micro:bit #1");
            System.out.println("Envoi de positions GPS toutes les 3 secondes...");
            System.out.println();

            // Positions GPS simulées (parcours autour de Paris)
            double[][] positions = {
                    { 48.8566, 2.3522 }, // Paris - Tour Eiffel
                    { 48.8606, 2.3376 }, // Arc de Triomphe
                    { 48.8738, 2.2950 }, // La Défense
                    { 48.8584, 2.2945 }, // Bois de Boulogne
                    { 48.8462, 2.3371 }, // Montparnasse
                    { 48.8529, 2.3499 }, // Luxembourg
                    { 48.8534, 2.3488 }, // Panthéon
                    { 48.8530, 2.3499 }, // Sorbonne
                    { 48.8606, 2.3376 }, // Retour Arc de Triomphe
                    { 48.8566, 2.3522 } // Retour Tour Eiffel
            };

            String[] lieux = {
                    "Tour Eiffel",
                    "Arc de Triomphe",
                    "La Défense",
                    "Bois de Boulogne",
                    "Montparnasse",
                    "Luxembourg",
                    "Panthéon",
                    "Sorbonne",
                    "Arc de Triomphe",
                    "Tour Eiffel"
            };

            int compteur = 0;
            Random random = new Random();

            // Parcours cyclique des positions
            while (true) {
                int index = compteur % positions.length;

                // Ajouter une petite variation aléatoire pour simuler un mouvement réel
                double lat = positions[index][0] + (random.nextDouble() - 0.5) * 0.001; // ±0.0005° (~50m)
                double lon = positions[index][1] + (random.nextDouble() - 0.5) * 0.001;

                // Arrondir à 4 décimales (~11m de précision)
                lat = Math.round(lat * 10000.0) / 10000.0;
                lon = Math.round(lon * 10000.0) / 10000.0;

                // Envoi de la latitude
                String messageLat = String.format("LAT;%.4f", lat);
                microbit.sendMessage(messageLat);
                System.out.printf("[%d] %s - Latitude: %.4f°%n",
                        compteur + 1, lieux[index], lat);

                Thread.sleep(1500); // Pause entre lat et lon

                // Envoi de la longitude
                String messageLon = String.format("LON;%.4f", lon);
                microbit.sendMessage(messageLon);
                System.out.printf("[%d] %s - Longitude: %.4f°%n",
                        compteur + 1, lieux[index], lon);

                System.out.printf("    → Position complète: %.4f, %.4f%n%n", lat, lon);

                Thread.sleep(1500); // Pause avant la prochaine position

                compteur++;
            }

        } catch (Exception e) {
            System.err.println("Erreur: " + e.getMessage());
            e.printStackTrace();
        } finally {
            if (microbit != null) {
                microbit.close();
            }
        }
    }
}
