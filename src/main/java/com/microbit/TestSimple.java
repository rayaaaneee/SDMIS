package com.microbit;

import java.util.Scanner;

/**
 * Version simplifiée pour tester avec 1 seul micro:bit
 * Envoie des données sans attendre de retour
 */
public class TestSimple {

    public static void main(String[] args) {
        System.out.println("╔═══════════════════════════════════════════╗");
        System.out.println("║  TEST SIMPLE : PC → micro:bit (1 seul)   ║");
        System.out.println("╚═══════════════════════════════════════════╝\n");

        // Lister les ports disponibles
        MicrobitLink.listAvailablePorts();

        // Demander le port à utiliser
        Scanner scanner = new Scanner(System.in);
        System.out.print("Entrez le nom du port (ex: COM4) : ");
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
            System.err.println("  1. Le micro:bit est bien branché en USB");
            System.err.println("  2. Le port COM est correct");
            System.err.println("  3. Aucun autre programme n'utilise le port");
            scanner.close();
            return;
        }

        System.out.println("\n▶ Test d'envoi de données...\n");
        System.out.println("📌 Observez le micro:bit : un ◇ doit clignoter à chaque envoi\n");

        try {
            // Test 1 : Envoyer des nombres simples
            System.out.println("--- Test 1 : Nombres simples ---");
            for (int i = 0; i <= 10; i++) {
                System.out.println("📤 Envoi : " + i);
                link.sendInt(i);
                Thread.sleep(5000);
            }

            System.out.println("\n✓ Test 1 terminé\n");
            Thread.sleep(1000);

            // Test 2 : Messages formatés SPEED
            System.out.println("--- Test 2 : Messages SPEED ---");
            for (int speed = 0; speed <= 100; speed += 10) {
                System.out.println("📤 Envoi : SPEED;" + speed);
                link.sendFormattedMessage("SPEED", speed);
                Thread.sleep(5000);
            }

            System.out.println("\n✓ Test 2 terminé\n");
            Thread.sleep(1000);

            // Test 3 : Messages formatés TEMP
            System.out.println("--- Test 3 : Messages TEMP ---");
            for (int temp = 15; temp <= 30; temp += 3) {
                System.out.println("📤 Envoi : TEMP;" + temp);
                link.sendFormattedMessage("TEMP", temp);
                Thread.sleep(5000);
            }

            System.out.println("\n✓ Test 3 terminé\n");
            Thread.sleep(1000);

            // Test 4 : Simulation continue
            System.out.println("--- Test 4 : Simulation continue (40 secondes) ---");
            int value = 0;
            int direction = 1;

            for (int i = 0; i < 20; i++) {
                value += direction * 5;

                if (value >= 100) {
                    value = 100;
                    direction = -1;
                } else if (value <= 0) {
                    value = 0;
                    direction = 1;
                }

                System.out.println("📤 Envoi : VALUE;" + value);
                link.sendFormattedMessage("VALUE", value);
                Thread.sleep(5000);
            }

            System.out.println("\n✓ Tous les tests terminés !\n");

        } catch (InterruptedException e) {
            System.err.println("✗ Test interrompu");
        } finally {
            // Fermer proprement
            link.close();
            scanner.close();
        }

        System.out.println("╔═══════════════════════════════════════════╗");
        System.out.println("║  RÉSUMÉ DU TEST                           ║");
        System.out.println("╠═══════════════════════════════════════════╣");
        System.out.println("║  ✓ Communication PC → micro:bit OK        ║");
        System.out.println("║  ⏳ En attente du 2ème micro:bit          ║");
        System.out.println("║     pour tester la communication radio    ║");
        System.out.println("╚═══════════════════════════════════════════╝");

        System.out.println("\n👋 Au revoir !");
    }
}
