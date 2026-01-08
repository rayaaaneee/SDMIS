package com.microbit;

import com.fazecast.jSerialComm.SerialPort;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

public class TestProtocoleReceptionAuto {
    private static final DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm:ss");
    private static int messageCount = 0;
    private static boolean DEBUG = false; // Set to true to see raw messages

    public static void main(String[] args) {
        if (args.length < 1) {
            System.out.println("Usage: java TestProtocoleReceptionAuto <PORT> [--debug]");
            return;
        }

        // Check for debug flag
        for (String arg : args) {
            if ("--debug".equals(arg)) {
                DEBUG = true;
            }
        }

        String portName = args[0];
        SerialPort port = SerialPort.getCommPort(portName);
        port.setComPortParameters(115200, 8, 1, 0);
        port.setComPortTimeouts(SerialPort.TIMEOUT_READ_SEMI_BLOCKING, 0, 0);

        if (!port.openPort()) {
            System.err.println("❌ Impossible d'ouvrir le port " + portName);
            return;
        }

        System.out.println("=== TEST PROTOCOLE TEXTE - RÉCEPTION AUTOMATIQUE ===\n");
        System.out.println("Port : " + portName);
        System.out.println("✓ Port ouvert");
        System.out.println("✓ En attente de messages (POS, REQ, STA)...\n");

        StringBuilder buffer = new StringBuilder();

        try {
            while (true) {
                while (port.bytesAvailable() > 0) {
                    byte[] readBuffer = new byte[port.bytesAvailable()];
                    port.readBytes(readBuffer, readBuffer.length);

                    for (byte b : readBuffer) {
                        char c = (char) b;
                        if (c == '\n') {
                            String message = buffer.toString().trim();
                            if (message.length() > 0) {
                                messageCount++;
                                String timestamp = LocalTime.now().format(timeFormatter);

                                if (DEBUG) {
                                    System.out.printf("[DEBUG] Raw message: '%s' (length=%d)\n", message,
                                            message.length());
                                }

                                // Remove any leading garbage characters
                                message = message.replaceAll("^[^A-Z]*", "");

                                if (message.startsWith("POS|")) {
                                    String[] parts = message.split("\\|");
                                    if (parts.length >= 5) {
                                        System.out.printf("📍 [%s] Message #%d - POSITION\n", timestamp, messageCount);
                                        System.out.printf("   ├─ SEQ      : %s\n", parts[1]);
                                        System.out.printf("   ├─ Véhicule : %s\n", parts[2]);
                                        System.out.printf("   ├─ Latitude : %s°\n", parts[3]);
                                        System.out.printf("   └─ Longitude: %s°\n\n", parts[4]);
                                    }
                                } else if (message.startsWith("REQ|")) {
                                    String[] parts = message.split("\\|");
                                    if (parts.length >= 5) {
                                        System.out.printf("🚒 [%s] Message #%d - DEMANDE RENFORT\n", timestamp,
                                                messageCount);
                                        System.out.printf("   ├─ SEQ       : %s\n", parts[1]);
                                        System.out.printf("   ├─ Véhicule  : %s\n", parts[2]);
                                        System.out.printf("   ├─ Ressource : %s\n", parts[3]);
                                        System.out.printf("   └─ Quantité  : %s\n\n", parts[4]);
                                    }
                                } else if (message.startsWith("STA|")) {
                                    String[] parts = message.split("\\|");
                                    if (parts.length >= 4) {
                                        System.out.printf("📊 [%s] Message #%d - CHANGEMENT STATUT\n", timestamp,
                                                messageCount);
                                        System.out.printf("   ├─ SEQ      : %s\n", parts[1]);
                                        System.out.printf("   ├─ Véhicule : %s\n", parts[2]);
                                        System.out.printf("   ├─ Statut   : %s\n", parts[3]);
                                        if (parts.length >= 5 && !parts[4].isEmpty()) {
                                            System.out.printf("   └─ Info     : %s\n\n", parts[4]);
                                        } else {
                                            System.out.println();
                                        }
                                    }
                                } else {
                                    System.out.printf("📨 [%s] Message: %s\n", timestamp, message);
                                }
                            }
                            buffer.setLength(0);
                        } else if (c != '\r') {
                            buffer.append(c);
                        }
                    }
                }
                Thread.sleep(10);
            }
        } catch (InterruptedException e) {
            // Interrupted
        }

        port.closePort();
        System.out.println("\n✓ Port fermé");
    }
}
