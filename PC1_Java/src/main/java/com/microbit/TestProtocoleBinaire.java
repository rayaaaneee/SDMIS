package com.microbit;

import com.fazecast.jSerialComm.SerialPort;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Random;

public class TestProtocoleBinaire {
    private static SerialPort port;
    private static final DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm:ss");
    private static volatile boolean running = true;
    private static volatile int ackCount = 0;
    private static volatile int totalMessagesSent = 0;

    // Message types
    private static final byte MSG_TYPE_POS = 0x10;
    private static final byte MSG_TYPE_REQ = 0x11;
    private static final byte MSG_TYPE_STA = 0x12;

    // Resource types
    private static final byte RES_EAU = 0;
    private static final byte RES_MED = 1;
    private static final byte RES_ECH = 2;
    private static final byte RES_REN = 3;

    // Status codes
    private static final byte STATUS_DIS = 0;
    private static final byte STATUS_INT = 1;
    private static final byte STATUS_HOS = 2;
    private static final byte STATUS_CAS = 3;

    static class ResponseListener extends Thread {
        public void run() {
            StringBuilder buffer = new StringBuilder();
            while (running) {
                try {
                    while (port.bytesAvailable() > 0) {
                        byte[] readBuffer = new byte[port.bytesAvailable()];
                        port.readBytes(readBuffer, readBuffer.length);

                        for (byte b : readBuffer) {
                            char c = (char) b;
                            if (c == '\n') {
                                String message = buffer.toString();
                                String timestamp = LocalTime.now().format(timeFormatter);

                                // DEBUG: Afficher TOUS les messages bruts reçus
                                System.out.printf("    [%s] 🔍 RAW M1←M2: \"%s\" (%d bytes)\n",
                                        timestamp, message, message.length());

                                if (message.startsWith("ACK:") || message.contains("ACK:")) {
                                    // Compter tous les ACKs (même multiples dans une ligne)
                                    int count = 0;
                                    int index = 0;
                                    while ((index = message.indexOf("ACK:", index)) != -1) {
                                        count++;
                                        index += 4;
                                    }
                                    ackCount += count;
                                    System.out.printf("    [%s] ✓ %d ACK(s) reçu(s) de M2 (total: %d/%d = %.1f%%)\n",
                                            timestamp, count, ackCount, totalMessagesSent,
                                            totalMessagesSent > 0 ? (100.0 * ackCount / totalMessagesSent) : 0.0);
                                }
                                buffer.setLength(0);
                            } else if (c != '\r') {
                                buffer.append(c);
                            }
                        }
                    }
                    Thread.sleep(10);
                } catch (InterruptedException e) {
                    break;
                }
            }
        }
    }

    private static void sendPOSMessage(int seq, int vehicleId, float lat, float lon) {
        ByteBuffer buffer = ByteBuffer.allocate(16);
        buffer.order(ByteOrder.LITTLE_ENDIAN);
        buffer.put(MSG_TYPE_POS); // 1 byte
        buffer.put((byte) 0); // 1 byte padding
        buffer.putShort((short) seq); // 2 bytes
        buffer.putFloat(lat); // 4 bytes
        buffer.putFloat(lon); // 4 bytes
        buffer.putInt(vehicleId); // 4 bytes (uint32_t)

        totalMessagesSent++;
        port.writeBytes(buffer.array(), 16);
        port.flushIOBuffers(); // Force l'envoi immédiat
        System.out.printf("[%s] 📍 ENVOI POS (binaire): seq=%d, V%d, %.5f, %.5f (16 bytes)\n",
                LocalTime.now().format(timeFormatter), seq, vehicleId, lat, lon);
    }

    private static void sendREQMessage(int seq, int vehicleId, byte resourceType, int quantity) {
        ByteBuffer buffer = ByteBuffer.allocate(10);
        buffer.order(ByteOrder.LITTLE_ENDIAN);
        buffer.put(MSG_TYPE_REQ); // 1 byte
        buffer.putShort((short) seq); // 2 bytes
        buffer.putShort((short) (vehicleId & 0xFFFF)); // 2 bytes (uint16_t)
        buffer.put(resourceType); // 1 byte
        buffer.putShort((short) (quantity & 0xFFFF)); // 2 bytes (uint16_t)
        buffer.putShort((short) 0); // 2 bytes padding

        totalMessagesSent++;
        String[] resNames = { "EAU", "MED", "ECH", "REN" };
        port.writeBytes(buffer.array(), 10);
        port.flushIOBuffers(); // Force l'envoi immédiat
        System.out.printf("[%s] 🚒 ENVOI REQ (binaire): seq=%d, V%d, %s, %d (10 bytes)\n",
                LocalTime.now().format(timeFormatter), seq, vehicleId, resNames[resourceType], quantity);
    }

    private static void sendSTAMessage(int seq, int vehicleId, byte status, byte info) {
        ByteBuffer buffer = ByteBuffer.allocate(8);
        buffer.order(ByteOrder.LITTLE_ENDIAN);
        buffer.put(MSG_TYPE_STA); // 1 byte
        buffer.putShort((short) seq); // 2 bytes
        buffer.putShort((short) (vehicleId & 0xFFFF)); // 2 bytes (uint16_t)
        buffer.put(status); // 1 byte
        buffer.put(info); // 1 byte
        buffer.put((byte) 0); // 1 byte padding

        totalMessagesSent++;
        String[] statusNames = { "DIS", "INT", "HOS", "CAS" };
        port.writeBytes(buffer.array(), 8);
        port.flushIOBuffers(); // Force l'envoi immédiat
        System.out.printf("[%s] 📊 ENVOI STA (binaire): seq=%d, V%d, %s (8 bytes)\n",
                LocalTime.now().format(timeFormatter), seq, vehicleId, statusNames[status]);
    }

    public static void main(String[] args) {
        if (args.length < 1) {
            System.out.println("Usage: java TestProtocoleBinaire <PORT>");
            return;
        }

        String portName = args[0];
        port = SerialPort.getCommPort(portName);
        port.setComPortParameters(115200, 8, 1, 0);
        port.setComPortTimeouts(SerialPort.TIMEOUT_READ_SEMI_BLOCKING, 0, 0);

        if (!port.openPort()) {
            System.err.println("❌ Impossible d'ouvrir le port " + portName);
            return;
        }

        System.out.println("=== TEST PROTOCOLE BINAIRE AUTOMATIQUE ===\n");
        System.out.println("Port : " + portName);
        System.out.println("✓ Port ouvert");
        System.out.println("✓ Envoi automatique de messages binaires (POS, REQ, STA)\n");

        ResponseListener listener = new ResponseListener();
        listener.start();

        Random random = new Random();
        int seq = 1;

        float[] lats = { 45.7489f, 45.7576f, 45.7640f, 45.7423f, 45.7500f };
        float[] lons = { 4.8467f, 4.8320f, 4.8357f, 4.8500f, 4.8400f };
        byte[] resources = { RES_EAU, RES_MED, RES_ECH, RES_REN };
        byte[] statuses = { STATUS_DIS, STATUS_INT, STATUS_HOS, STATUS_CAS };

        try {
            for (int i = 0; i < 20; i++) {
                int msgType = i % 3;

                // Générer des valeurs aléatoires entre 0 et 60000
                int vehicleId = random.nextInt(60001); // 0 à 60000
                int prevAckCount = ackCount;
                boolean ackReceived = false;
                int retryCount = 0;
                int maxRetries = 3;

                while (!ackReceived && retryCount <= maxRetries) {
                    if (retryCount > 0) {
                        System.out.printf("⚠️  Retry #%d (no ACK for seq=%d)\n", retryCount, seq);
                    }

                    switch (msgType) {
                        case 0: // POS
                            float lat = lats[random.nextInt(lats.length)];
                            float lon = lons[random.nextInt(lons.length)];
                            sendPOSMessage(seq, vehicleId, lat, lon);
                            break;

                        case 1: // REQ
                            byte resource = resources[random.nextInt(resources.length)];
                            int quantity = random.nextInt(60001); // 0 à 60000
                            sendREQMessage(seq, vehicleId, resource, quantity);
                            break;

                        case 2: // STA
                            byte status = statuses[random.nextInt(statuses.length)];
                            byte info = (byte) random.nextInt(256); // 0 à 255
                            sendSTAMessage(seq, vehicleId, status, info);
                            break;
                    }

                    // Attendre l'ACK (5 secondes)
                    Thread.sleep(5000);

                    // Vérifier si ACK reçu
                    if (ackCount > prevAckCount) {
                        ackReceived = true;
                    } else {
                        retryCount++;
                    }
                }

                if (!ackReceived) {
                    System.out.printf("❌ Aucun ACK après %d tentatives (seq=%d)\n", maxRetries + 1, seq);
                }

                seq++;
            }
        } catch (InterruptedException e) {
            // Interrupted
        }

        // Attendre les derniers ACKs
        System.out.println("\n⏳ Attente des derniers ACKs (5 secondes)...");
        try {
            Thread.sleep(5000);
        } catch (InterruptedException e) {
            // Ignore
        }

        running = false;
        listener.interrupt();
        try {
            listener.join(1000);
        } catch (InterruptedException e) {
            // Ignore
        }

        port.closePort();
        System.out.println("\n========================================");
        System.out.println("✓ Test terminé");
        System.out.println("========================================");
        System.out.printf("Messages envoyés : %d\n", totalMessagesSent);
        System.out.printf("ACKs reçus       : %d\n", ackCount);
        System.out.printf("Taux de réussite : %.1f%%\n",
                totalMessagesSent > 0 ? (100.0 * ackCount / totalMessagesSent) : 0.0);
        System.out.println("========================================");
        System.out.println("Format binaire: POS=16 bytes, REQ=10 bytes, STA=8 bytes");
        System.out.println("Avec chiffrement: POS=28, REQ=22, STA=20 bytes (tous < 32 bytes limit)");
        System.out.println("Messages verbeux reçus sur PC2: 44-65 bytes (>32 bytes!)");
        System.out.println("VehicleId: 0-60000 (uint16_t), Quantity: 0-60000 (uint16_t)");
    }
}
