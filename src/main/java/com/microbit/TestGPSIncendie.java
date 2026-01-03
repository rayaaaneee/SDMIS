package com.microbit;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;

/**
 * Simulation GPS d'intervention incendie à Lyon
 * - Position de l'incendie (fixe)
 * - Positions de 3 camions de pompiers en déplacement
 * Précision GPS: 6 décimales (~0.11m)
 */
public class TestGPSIncendie {

    public static void main(String[] args) {
        String portName = "COM6"; // Port du micro:bit #1

        System.out.println("╔════════════════════════════════════════════════════════════╗");
        System.out.println("║   SIMULATION GPS - INTERVENTION INCENDIE À LYON           ║");
        System.out.println("╚════════════════════════════════════════════════════════════╝");
        System.out.println("Port: " + portName);
        System.out.println();

        MicrobitLink microbit = null;
        try {
            microbit = new MicrobitLink(portName);
            System.out.println("✓ Connexion établie avec le micro:bit #1");
            System.out.println();

            // ═══════════════════════════════════════════════════════════
            // POSITION DE L'INCENDIE (FIXE) - Quartier Confluence, Lyon
            // ═══════════════════════════════════════════════════════════
            final double INCENDIE_LAT = 45.740320;
            final double INCENDIE_LON = 4.818560;
            final String INCENDIE_LIEU = "Confluence - Musée des Confluences";

            System.out.println("🔥 INCENDIE DÉTECTÉ:");
            System.out.printf("   Lieu: %s%n", INCENDIE_LIEU);
            System.out.printf("   Position: %.6f, %.6f%n%n", INCENDIE_LAT, INCENDIE_LON);

            // ═══════════════════════════════════════════════════════════
            // POSITIONS INITIALES DES CAMIONS DE POMPIERS
            // ═══════════════════════════════════════════════════════════
            // Camion 1: Caserne Gerland (sud) → vers incendie
            double[][] parcoursCamion1 = {
                    { 45.726789, 4.827456 }, // Caserne Gerland
                    { 45.730123, 4.825789 }, // Avenue Jean Jaurès
                    { 45.733456, 4.823234 }, // Pont Pasteur
                    { 45.736789, 4.820987 }, // Quai Perrache
                    { 45.740320, 4.818560 } // INCENDIE
            };

            // Camion 2: Caserne Bellecour (nord) → vers incendie
            double[][] parcoursCamion2 = {
                    { 45.758234, 4.832123 }, // Caserne Bellecour
                    { 45.754567, 4.829876 }, // Place Bellecour
                    { 45.750890, 4.827345 }, // Pont Bonaparte
                    { 45.747123, 4.824678 }, // Cours Charlemagne
                    { 45.743456, 4.821234 }, // Quai Rambaud
                    { 45.740320, 4.818560 } // INCENDIE
            };

            // Camion 3: Caserne Vaise (ouest) → vers incendie
            double[][] parcoursCamion3 = {
                    { 45.781234, 4.803456 }, // Caserne Vaise
                    { 45.775678, 4.807890 }, // Quai Clemenceau
                    { 45.770123, 4.811234 }, // Place des Terreaux
                    { 45.764567, 4.814567 }, // Rue de la République
                    { 45.758890, 4.817890 }, // Pont Lafayette
                    { 45.753234, 4.820123 }, // Gare Perrache
                    { 45.747678, 4.819456 }, // Sainte-Blandine
                    { 45.740320, 4.818560 } // INCENDIE
            };

            String[] etapesCamion1 = {
                    "Caserne Gerland - DÉPART",
                    "Avenue Jean Jaurès",
                    "Pont Pasteur",
                    "Quai Perrache",
                    "🔥 ARRIVÉE SUR SITE"
            };

            String[] etapesCamion2 = {
                    "Caserne Bellecour - DÉPART",
                    "Place Bellecour",
                    "Pont Bonaparte",
                    "Cours Charlemagne",
                    "Quai Rambaud",
                    "🔥 ARRIVÉE SUR SITE"
            };

            String[] etapesCamion3 = {
                    "Caserne Vaise - DÉPART",
                    "Quai Clemenceau",
                    "Place des Terreaux",
                    "Rue de la République",
                    "Pont Lafayette",
                    "Gare Perrache",
                    "Sainte-Blandine",
                    "🔥 ARRIVÉE SUR SITE"
            };

            Random random = new Random();
            DateTimeFormatter timeFormat = DateTimeFormatter.ofPattern("HH:mm:ss");

            int iteration = 0;
            int indexCamion1 = 0;
            int indexCamion2 = 0;
            int indexCamion3 = 0;

            System.out.println("🚒 DÉPLOIEMENT DES CAMIONS:");
            System.out.println("   Camion 1: Gerland (Sud)");
            System.out.println("   Camion 2: Bellecour (Nord)");
            System.out.println("   Camion 3: Vaise (Ouest)");
            System.out.println();
            System.out.println("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            System.out.println();

            // ═══════════════════════════════════════════════════════════
            // BOUCLE PRINCIPALE - Envoi cyclique des positions
            // ═══════════════════════════════════════════════════════════
            while (true) {
                String timestamp = LocalTime.now().format(timeFormat);
                System.out.printf("⏰ [%s] Itération #%d%n%n", timestamp, iteration + 1);

                // ───────────────────────────────────────────────────────
                // ENVOI POSITION INCENDIE (toutes les 3 itérations)
                // ───────────────────────────────────────────────────────
                if (iteration % 3 == 0) {
                    envoyerPosition(microbit, "FIRE", INCENDIE_LAT, INCENDIE_LON,
                            INCENDIE_LIEU, "🔥", random, 0.000001); // Précision ±10cm
                    System.out.println();
                }

                // ───────────────────────────────────────────────────────
                // ENVOI POSITION CAMION 1
                // ───────────────────────────────────────────────────────
                if (indexCamion1 < parcoursCamion1.length) {
                    envoyerPosition(microbit, "T1",
                            parcoursCamion1[indexCamion1][0],
                            parcoursCamion1[indexCamion1][1],
                            "Camion 1 - " + etapesCamion1[indexCamion1],
                            "🚒", random, 0.00001); // Précision ±1m

                    // Avancer à l'étape suivante toutes les 2 itérations
                    if (iteration % 2 == 1) {
                        indexCamion1++;
                    }
                } else {
                    // Camion 1 arrivé - position stable
                    envoyerPosition(microbit, "T1", INCENDIE_LAT, INCENDIE_LON,
                            "Camion 1 - SUR PLACE", "🚒✓", random, 0.000005);
                }
                System.out.println();

                // ───────────────────────────────────────────────────────
                // ENVOI POSITION CAMION 2
                // ───────────────────────────────────────────────────────
                if (indexCamion2 < parcoursCamion2.length) {
                    envoyerPosition(microbit, "T2",
                            parcoursCamion2[indexCamion2][0],
                            parcoursCamion2[indexCamion2][1],
                            "Camion 2 - " + etapesCamion2[indexCamion2],
                            "🚒", random, 0.00001);

                    if (iteration % 2 == 1) {
                        indexCamion2++;
                    }
                } else {
                    envoyerPosition(microbit, "T2", INCENDIE_LAT, INCENDIE_LON,
                            "Camion 2 - SUR PLACE", "🚒✓", random, 0.000005);
                }
                System.out.println();

                // ───────────────────────────────────────────────────────
                // ENVOI POSITION CAMION 3
                // ───────────────────────────────────────────────────────
                if (indexCamion3 < parcoursCamion3.length) {
                    envoyerPosition(microbit, "T3",
                            parcoursCamion3[indexCamion3][0],
                            parcoursCamion3[indexCamion3][1],
                            "Camion 3 - " + etapesCamion3[indexCamion3],
                            "🚒", random, 0.00001);

                    if (iteration % 2 == 1) {
                        indexCamion3++;
                    }
                } else {
                    envoyerPosition(microbit, "T3", INCENDIE_LAT, INCENDIE_LON,
                            "Camion 3 - SUR PLACE", "🚒✓", random, 0.000005);
                }

                System.out.println("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
                System.out.println();

                Thread.sleep(2000); // Pause entre chaque cycle
                iteration++;
            }

        } catch (Exception e) {
            System.err.println("❌ Erreur: " + e.getMessage());
            e.printStackTrace();
        } finally {
            if (microbit != null) {
                microbit.close();
            }
        }
    }

    /**
     * Envoie une position GPS via micro:bit avec variation aléatoire
     * 
     * @param microbit    Instance de connexion
     * @param prefix      Préfixe du message (FIRE, T1, T2, T3)
     * @param lat         Latitude de base
     * @param lon         Longitude de base
     * @param description Description lisible
     * @param icon        Icône pour l'affichage
     * @param random      Générateur aléatoire
     * @param variation   Amplitude de variation aléatoire
     */
    private static void envoyerPosition(MicrobitLink microbit, String prefix,
            double lat, double lon, String description, String icon,
            Random random, double variation) throws Exception {

        // Ajouter variation aléatoire pour simuler le mouvement
        double latActuelle = lat + (random.nextDouble() - 0.5) * 2 * variation;
        double lonActuelle = lon + (random.nextDouble() - 0.5) * 2 * variation;

        // Arrondir à 6 décimales (~11cm de précision)
        latActuelle = Math.round(latActuelle * 1000000.0) / 1000000.0;
        lonActuelle = Math.round(lonActuelle * 1000000.0) / 1000000.0;

        // Format des messages: PREFIX_LAT;valeur et PREFIX_LON;valeur
        String messageLat = String.format("%s_LAT;%.6f", prefix, latActuelle);
        String messageLon = String.format("%s_LON;%.6f", prefix, lonActuelle);

        // Envoi latitude
        microbit.sendMessage(messageLat);
        System.out.printf("   %s %s%n", icon, description);
        System.out.printf("      📍 Latitude:  %.6f°%n", latActuelle);

        Thread.sleep(800); // Pause entre lat et lon

        // Envoi longitude
        microbit.sendMessage(messageLon);
        System.out.printf("      📍 Longitude: %.6f°%n", lonActuelle);
        System.out.printf("      ➤ Envoyé: %s / %s%n", messageLat, messageLon);
    }
}
