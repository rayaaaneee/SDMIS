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

                                if (message.startsWith("ACK:")) {
                                    System.out.printf("    [%s] ✓ ACK reçu de M2\n", timestamp);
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

        port.writeBytes(buffer.array(), 16);
        System.out.printf("[%s] 📍 ENVOI POS (binaire): seq=%d, V%d, %.5f, %.5f (16 bytes)\n",
                LocalTime.now().format(timeFormatter), seq, vehicleId, lat, lon);
    }

    private static void sendREQMessage(int seq, int vehicleId, byte resourceType, int quantity) {
        ByteBuffer buffer = ByteBuffer.allocate(9);
        buffer.order(ByteOrder.LITTLE_ENDIAN);
        buffer.put(MSG_TYPE_REQ); // 1 byte
        buffer.putShort((short) seq); // 2 bytes
        buffer.put((byte) vehicleId); // 1 byte
        buffer.put(resourceType); // 1 byte
        buffer.putShort((short) quantity); // 2 bytes
        buffer.putShort((short) 0); // 2 bytes padding

        String[] resNames = { "EAU", "MED", "ECH", "REN" };
        port.writeBytes(buffer.array(), 9);
        System.out.printf("[%s] 🚒 ENVOI REQ (binaire): seq=%d, V%d, %s, %d (9 bytes)\n",
                LocalTime.now().format(timeFormatter), seq, vehicleId, resNames[resourceType], quantity);
    }

    private static void sendSTAMessage(int seq, int vehicleId, byte status, byte info) {
        ByteBuffer buffer = ByteBuffer.allocate(7);
        buffer.order(ByteOrder.LITTLE_ENDIAN);
        buffer.put(MSG_TYPE_STA); // 1 byte
        buffer.putShort((short) seq); // 2 bytes
        buffer.put((byte) vehicleId); // 1 byte
        buffer.put(status); // 1 byte
        buffer.put(info); // 1 byte
        buffer.put((byte) 0); // 1 byte padding

        String[] statusNames = { "DIS", "INT", "HOS", "CAS" };
        port.writeBytes(buffer.array(), 7);
        System.out.printf("[%s] 📊 ENVOI STA (binaire): seq=%d, V%d, %s (7 bytes)\n",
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
        int vehicleId = 12;
        int seq = 1;

        float[] lats = { 45.7489f, 45.7576f, 45.7640f, 45.7423f, 45.7500f };
        float[] lons = { 4.8467f, 4.8320f, 4.8357f, 4.8500f, 4.8400f };
        byte[] resources = { RES_EAU, RES_MED, RES_ECH, RES_REN };
        byte[] statuses = { STATUS_DIS, STATUS_INT, STATUS_HOS, STATUS_CAS };

        try {
            for (int i = 0; i < 20; i++) {
                int msgType = i % 3;
                switch (msgType) {
                    case 0: // POS
                        float lat = lats[random.nextInt(lats.length)];
                        float lon = lons[random.nextInt(lons.length)];
                        sendPOSMessage(seq++, vehicleId, lat, lon);
                        break;

                    case 1: // REQ
                        byte resource = resources[random.nextInt(resources.length)];
                        int quantity = 500 + random.nextInt(1000);
                        sendREQMessage(seq++, vehicleId, resource, quantity);
                        break;

                    case 2: // STA
                        byte status = statuses[random.nextInt(statuses.length)];
                        byte info = 0;
                        sendSTAMessage(seq++, vehicleId, status, info);
                        break;
                }

                Thread.sleep(2000);
            }
        } catch (InterruptedException e) {
            // Interrupted
        }

        running = false;
        listener.interrupt();
        try {
            listener.join(1000);
        } catch (InterruptedException e) {
            // Ignore
        }

        port.closePort();
        System.out.println("\n✓ Test terminé");
        System.out.println("Format binaire: POS=16 bytes, REQ=9 bytes, STA=7 bytes");
        System.out.println("Avec chiffrement: POS=28, REQ=21, STA=19 bytes (tous < 32 bytes limit)");
    }
}
