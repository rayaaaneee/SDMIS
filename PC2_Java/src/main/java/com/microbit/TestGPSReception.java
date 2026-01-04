package com.microbit;

import com.fazecast.jSerialComm.SerialPort;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;

public class TestGPSReception {
    public static void main(String[] args) {
        System.out.println("=== TEST GPS - RÉCEPTION COORDONNÉES (FORMAT BINAIRE) ===\n");

        String portName = args.length > 0 ? args[0] : "COM3";
        System.out.println("Port : " + portName);

        SerialPort port = SerialPort.getCommPort(portName);
        port.setBaudRate(115200);

        if (!port.openPort()) {
            System.err.println("✗ Impossible d'ouvrir " + portName);
            return;
        }

        System.out.println("✓ Port " + portName + " ouvert");
        System.out.println("▶ En attente de coordonnées GPS (format binaire: 8 bytes)...\n");

        int count = 0;
        ArrayList<Byte> buffer = new ArrayList<>();

        try {
            while (true) {
                while (port.bytesAvailable() > 0) {
                    byte[] readBuffer = new byte[port.bytesAvailable()];
                    port.readBytes(readBuffer, readBuffer.length);

                    for (byte b : readBuffer) {
                        buffer.add(b);

                        // Attendre 8 bytes (4 lat + 4 lon)
                        if (buffer.size() >= 8) {
                            // Convertir ArrayList<Byte> en byte[]
                            byte[] data = new byte[8];
                            for (int i = 0; i < 8; i++) {
                                data[i] = buffer.get(i);
                            }

                            // Décoder les floats (little-endian)
                            ByteBuffer bb = ByteBuffer.wrap(data);
                            bb.order(ByteOrder.LITTLE_ENDIAN);
                            float lat = bb.getFloat();
                            float lon = bb.getFloat();

                            // Valider les coordonnées (Lyon zone)
                            if (lat >= 45.0 && lat <= 46.0 && lon >= 4.0 && lon <= 5.0) {
                                count++;
                                String timestamp = java.time.LocalTime.now().format(
                                        java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"));

                                System.out.printf("📍 [%s] Position #%d\n", timestamp, count);
                                System.out.printf("   ├─ Latitude : %.6f°\n", lat);
                                System.out.printf("   └─ Longitude: %.6f°\n\n", lon);
                            }

                            // Retirer les 8 bytes traités
                            buffer.subList(0, 8).clear();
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
