package fr.cpe.sdmis.sim.utils;

import java.nio.ByteBuffer;
import java.nio.ByteOrder; // Ajout
import java.nio.charset.StandardCharsets; // Ajout

import com.fazecast.jSerialComm.SerialPort;

public class MicrobitLink {

    private SerialPort serialPort;
    private boolean isConnected = false;

    public MicrobitLink(String portName) {
        connect(portName);
    }

    private void connect(String portName) {
        try {
            serialPort = SerialPort.getCommPort(portName);
            serialPort.setBaudRate(115200);

            // Timeout important pour éviter les blocages
            serialPort.setComPortTimeouts(SerialPort.TIMEOUT_WRITE_BLOCKING, 0, 0);

            if (serialPort.openPort()) {
                System.out.println("Micro:bit connecté sur " + portName);
                isConnected = true;
                // Petit délai pour laisser le port s'ouvrir
                try {
                    Thread.sleep(100);
                } catch (Exception e) {
                }
            } else {
                System.err.println("Échec ouverture port " + portName);
            }
        } catch (Exception e) {
            System.err.println("Erreur connexion Micro:bit: " + e.getMessage());
        }
    }

    public void close() {
        if (serialPort != null && serialPort.isOpen()) {
            serialPort.closePort();
        }
        isConnected = false;
        System.out.println("Micro:bit déconnecté");
    }

    public boolean isConnected() {
        return isConnected && serialPort != null && serialPort.isOpen();
    }

    /**
     * Envoie un message texte (ex: pour la tablette "OPCODE|ID|...")
     */
    public void sendMessage(String message) {
        if (!isConnected()) {
            return;
        }
        try {
            // Ajouter un saut de ligne pour délimiter
            String payload = message + "\n";
            byte[] data = payload.getBytes(StandardCharsets.UTF_8);
            serialPort.writeBytes(data, data.length);
            System.out.println("[Radio TX] " + message);
        } catch (Exception e) {
            System.err.println("Erreur envoi message: " + e.getMessage());
        }
    }

    /**
     * Envoie des coordonnées GPS en format binaire (8 bytes), inspiré de
     * TestGPS.java.
     */
    public void sendGpsBinary(double latitude, double longitude) {
        if (!isConnected()) {
            return;
        }
        try {
            // Format binaire: 4 bytes float (lat) + 4 bytes float (lon) = 8 bytes
            ByteBuffer buffer = ByteBuffer.allocate(8);
            buffer.order(ByteOrder.LITTLE_ENDIAN); // micro:bit est little-endian
            buffer.putFloat((float) latitude);
            buffer.putFloat((float) longitude);
            byte[] binaryData = buffer.array();

            serialPort.writeBytes(binaryData, binaryData.length);

            // Log moins verbeux (un point par envoi) pour ne pas spammer la console
            System.out.print(".");
        } catch (Exception e) {
            System.err.println("\nErreur envoi GPS: " + e.getMessage());
        }
    }
}
