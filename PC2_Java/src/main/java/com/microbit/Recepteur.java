package com.microbit;

import java.util.Scanner;

/**
 * Application de réception pour le PC #2
 * Reçoit et affiche les données du micro:bit #2 via série USB
 */
public class Recepteur {

    public static void main(String[] args) {
        System.out.println("╔═══════════════════════════════════════════╗");
        System.out.println("║  RÉCEPTEUR PC #2 ← micro:bit #2          ║");
        System.out.println("╚═══════════════════════════════════════════╝\n");

        // Lister les ports disponibles
        MicrobitLink.listAvailablePorts();

        // Demander le port à utiliser
        Scanner scanner = new Scanner(System.in);
        System.out.print("Entrez le port COM du micro:bit #2 (ex: COM4) : ");
        String portName = scanner.nextLine().trim();

        // Si vide, utiliser COM4 par défaut
        if (portName.isEmpty()) {
            portName = "COM4";
            System.out.println("→ Utilisation du port par défaut : " + portName);
        }

        // Créer la connexion
        MicrobitLink link = new MicrobitLink(portName);

        if (!link.isConnected()) {
            System.err.println("\n✗ Impossible de continuer sans connexion");
            System.err.println("Vérifiez que :");
            System.err.println("  1. Le micro:bit #2 est bien branché en USB");
            System.err.println("  2. Le port COM est correct");
            System.err.println("  3. Aucun autre programme n'utilise le port");
            scanner.close();
            return;
        }

        System.out.println("\n▶ En attente de données du micro:bit #2...\n");
        System.out.println("📌 Appuyez sur Ctrl+C pour arrêter\n");
        System.out.println("════════════════════════════════════════════");

        // Compteur de messages reçus
        int messageCount = 0;

        try {
            // Boucle infinie de réception
            while (true) {
                // Vérifier s'il y a des données disponibles
                if (link.hasData()) {
                    String receivedData = link.readLine();

                    if (receivedData != null && !receivedData.trim().isEmpty()) {
                        messageCount++;

                        // Timestamp
                        String timestamp = java.time.LocalTime.now().format(
                                java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"));

                        // Afficher la donnée reçue
                        System.out.println("📥 [" + timestamp + "] Message #" + messageCount + " : " + receivedData);

                        // Parser et afficher de manière structurée avec explications claires
                        if (receivedData.contains(";")) {
                            String[] parts = receivedData.split(";");
                            if (parts.length >= 2) {
                                String type = parts[0];
                                String valeur = parts[1];

                                // Expliquer le type de donnée
                                String explication = getExplication(type);

                                System.out.println("   ├─ Type  : " + type + " → " + explication);
                                
                                // Parser latitude,longitude si présent
                                if (valeur.contains(",")) {
                                    String[] coords = valeur.split(",");
                                    if (coords.length == 2) {
                                        System.out.println("   ├─ Latitude : " + coords[0] + "°");
                                        System.out.println("   └─ Longitude: " + coords[1] + "°");
                                    } else {
                                        System.out.println("   └─ Valeur: " + valeur);
                                    }
                                } else {
                                    System.out.println("   └─ Valeur: " + valeur);
                                }
                            }
                        } else {
                            System.out.println("   └─ Valeur: " + receivedData);
                        }
                        System.out.println();
                    }
                }

                // Petite pause pour ne pas surcharger le CPU
                Thread.sleep(50);
            }

        } catch (InterruptedException e) {
            System.out.println("\n✗ Réception interrompue");
        } catch (Exception e) {
            System.err.println("\n✗ Erreur : " + e.getMessage());
            e.printStackTrace();
        } finally {
            // Fermer proprement
            link.close();
            scanner.close();

            System.out.println("\n════════════════════════════════════════════");
            System.out.println("📊 Statistiques de réception");
            System.out.println("   Total de messages reçus : " + messageCount);
            System.out.println("════════════════════════════════════════════");
        }

        System.out.println("\n👋 Au revoir !");
    }

    /**
     * Retourne une explication claire pour chaque type de donnée
     */
    private static String getExplication(String type) {
        switch (type.toUpperCase()) {
            case "FIRE":
                return "🔥 INCENDIE (Position)";
            case "T1":
                return "🚒 CAMION 1 (Gerland)";
            case "T2":
                return "🚒 CAMION 2 (Bellecour)";
            case "T3":
                return "🚒 CAMION 3 (Vaise)";
            default:
                return "Donnée inconnue";
        }
    }
}
