package com.microbit;

import java.util.Scanner;

/**
 * Application principale de test de communication avec le micro:bit
 */
public class Main {
    
    public static void main(String[] args) {
        System.out.println("╔════════════════════════════════════════╗");
        System.out.println("║  Simulation PC → micro:bit → micro:bit ║");
        System.out.println("╚════════════════════════════════════════╝\n");
        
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
            scanner.close();
            return;
        }
        
        System.out.println("\n▶ Démarrage de la simulation...\n");
        
        try {
            // Simulation : variable qui évolue
            int speed = 0;
            int direction = 1; // 1 = montée, -1 = descente
            
            for (int i = 0; i < 50; i++) {
                // Modifier la vitesse
                speed += direction * 5;
                
                // Inverser la direction aux limites
                if (speed >= 100) {
                    speed = 100;
                    direction = -1;
                } else if (speed <= 0) {
                    speed = 0;
                    direction = 1;
                }
                
                // Envoyer la donnée
                System.out.println("📤 Envoi : SPEED;" + speed);
                link.sendFormattedMessage("SPEED", speed);
                
                // Attendre un peu
                Thread.sleep(500);
                
                // Vérifier s'il y a un retour du micro:bit
                if (link.hasData()) {
                    String response = link.readLine();
                    if (response != null && !response.isEmpty()) {
                        System.out.println("📥 Reçu : " + response);
                    }
                }
            }
            
            System.out.println("\n✓ Simulation terminée");
            
            // Test avec d'autres types de données
            System.out.println("\n▶ Test avec température...\n");
            for (int temp = 20; temp <= 30; temp++) {
                System.out.println("📤 Envoi : TEMP;" + temp);
                link.sendFormattedMessage("TEMP", temp);
                Thread.sleep(600);
                
                // Lire les retours
                if (link.hasData()) {
                    String response = link.readLine();
                    if (response != null && !response.isEmpty()) {
                        System.out.println("📥 Reçu : " + response);
                    }
                }
            }
            
            System.out.println("\n✓ Test terminé");
            
        } catch (InterruptedException e) {
            System.err.println("✗ Simulation interrompue");
        } finally {
            // Fermer proprement
            link.close();
            scanner.close();
        }
        
        System.out.println("\n👋 Au revoir !");
    }
}
