package com.microbit;

import com.fazecast.jSerialComm.SerialPort;

public class TestSimpleEnvoi {
    public static void main(String[] args) {
        System.out.println("=== TEST SIMPLE ENVOI ===\n");

        String portName = args.length > 0 ? args[0] : "COM6";
        System.out.println("Port : " + portName);

        SerialPort port = SerialPort.getCommPort(portName);
        port.setBaudRate(115200);

        if (!port.openPort()) {
            System.err.println("✗ Impossible d'ouvrir " + portName);
            return;
        }

        System.out.println("✓ Port " + portName + " ouvert");
        System.out.println("▶ Envoi des chiffres...\n");

        int counter = 0;

        try {
            while (true) {
                // Créer le message
                String message = String.valueOf(counter) + "\n";

                // Envoyer
                port.writeBytes(message.getBytes(), message.length());

                // Afficher
                String timestamp = java.time.LocalTime.now().format(
                        java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"));
                System.out.println("[" + timestamp + "] Envoyé : " + counter);

                // Incrémenter
                counter++;
                if (counter > 999)
                    counter = 0;

                // Attendre 1 seconde
                Thread.sleep(1000);
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            port.closePort();
        }
    }
}
