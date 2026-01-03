package com.microbit;

import com.fazecast.jSerialComm.SerialPort;

public class TestGPSReception {
    public static void main(String[] args) {
        System.out.println("=== TEST GPS - RÉCEPTION COORDONNÉES ===\n");

        String portName = args.length > 0 ? args[0] : "COM3";
        System.out.println("Port : " + portName);

        SerialPort port = SerialPort.getCommPort(portName);
        port.setBaudRate(115200);

        if (!port.openPort()) {
            System.err.println("✗ Impossible d'ouvrir " + portName);
            return;
        }

        System.out.println("✓ Port " + portName + " ouvert");
        System.out.println("▶ En attente de coordonnées GPS...\n");

        int count = 0;
        StringBuilder buffer = new StringBuilder();

        try {
            while (true) {
                while (port.bytesAvailable() > 0) {
                    byte[] readBuffer = new byte[port.bytesAvailable()];
                    port.readBytes(readBuffer, readBuffer.length);

                    for (byte b : readBuffer) {
                        char c = (char) b;
                        if (c == '\n') {
                            if (buffer.length() > 0) {
                                count++;
                                String timestamp = java.time.LocalTime.now().format(
                                        java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"));

                                String data = buffer.toString();

                                // Parser LAT,LON (avec virgules françaises possibles)
                                // Format peut être: 45.123,4.567 ou 45,123,4,567
                                String[] parts = data.split(",");

                                if (parts.length == 2) {
                                    // Format anglais: 45.123,4.567
                                    System.out.printf("📍 [%s] Position #%d\n", timestamp, count);
                                    System.out.printf("   ├─ Latitude : %s°\n", parts[0]);
                                    System.out.printf("   └─ Longitude: %s°\n\n", parts[1]);
                                } else if (parts.length == 4) {
                                    // Format français: 45,123,4,567 → 45.123,4.567
                                    String lat = parts[0] + "." + parts[1];
                                    String lon = parts[2] + "." + parts[3];
                                    System.out.printf("📍 [%s] Position #%d\n", timestamp, count);
                                    System.out.printf("   ├─ Latitude : %s°\n", lat);
                                    System.out.printf("   └─ Longitude: %s°\n\n", lon);
                                } else {
                                    System.out.printf("[%s] #%d : %s (format: %d parties)\n",
                                            timestamp, count, data, parts.length);
                                }

                                buffer.setLength(0);
                            }
                        } else if (c != '\r') {
                            buffer.append(c);
                        }
                    }
                }
                Thread.sleep(10);
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            port.closePort();
        }
    }
}
