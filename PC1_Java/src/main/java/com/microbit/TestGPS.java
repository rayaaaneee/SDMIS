package com.microbit;

import com.fazecast.jSerialComm.SerialPort;
import java.util.Random;

public class TestGPS {
    public static void main(String[] args) {
        System.out.println("=== TEST GPS - ENVOI COORDONNÉES ===\n");

        String portName = args.length > 0 ? args[0] : "COM6";
        System.out.println("Port : " + portName);

        SerialPort port = SerialPort.getCommPort(portName);
        port.setBaudRate(115200);

        if (!port.openPort()) {
            System.err.println("✗ Impossible d'ouvrir " + portName);
            return;
        }

        System.out.println("✓ Port " + portName + " ouvert");
        System.out.println("▶ Envoi des coordonnées GPS...\n");

        Random random = new Random();

        // Zone Lyon : latitude 45.75, longitude 4.85
        double latBase = 45.75;
        double lonBase = 4.85;
        double variation = 0.01; // environ 1km

        int count = 0;

        try {
            while (true) {
                // Générer coordonnées aléatoires autour de Lyon
                double lat = latBase + (random.nextDouble() * 2 - 1) * variation;
                double lon = lonBase + (random.nextDouble() * 2 - 1) * variation;

                // Format: LAT,LON (virgule comme séparateur)
                String message = String.format("%.6f,%.6f\n", lat, lon);

                // Envoyer
                port.writeBytes(message.getBytes(), message.length());

                // Afficher
                count++;
                String timestamp = java.time.LocalTime.now().format(
                        java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"));
                System.out.printf("[%s] #%d : LAT=%.6f°, LON=%.6f°\n",
                        timestamp, count, lat, lon);

                // Attendre 2 secondes entre chaque envoi
                Thread.sleep(2000);
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            port.closePort();
        }
    }
}
