package fr.cpe.sdmis.sim.utils;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;

import com.fazecast.jSerialComm.SerialPort;

public class MicrobitLink {

    private SerialPort serialPort;
    private String portName = "Simulation";

    public MicrobitLink() {
        // Mode simulation par défaut
    }

    public MicrobitLink(String portName) {
        connect(portName);
    }

    public void connect(String portName) {
        disconnect(); // Fermer l'ancien si nécessaire
        try {
            this.portName = portName;
            serialPort = SerialPort.getCommPort(portName);
            serialPort.setBaudRate(115200);
            serialPort.setComPortTimeouts(SerialPort.TIMEOUT_WRITE_BLOCKING, 0, 0);

            if (serialPort.openPort()) {
                System.out.println("Micro:bit connecté physiquement sur " + portName);
                try {
                    Thread.sleep(100);
                } catch (Exception e) {
                }
            } else {
                System.err.println("Échec ouverture port " + portName + " -> Mode Console");
                serialPort = null;
            }
        } catch (Exception e) {
            System.err.println("Erreur connexion: " + e.getMessage());
            serialPort = null;
        }
    }

    public void disconnect() {
        if (serialPort != null && serialPort.isOpen()) {
            serialPort.closePort();
        }
        serialPort = null;
        this.portName = "Simulation";
    }

    public void close() {
        disconnect();
    }

    public boolean isPhysicalConnection() {
        return serialPort != null && serialPort.isOpen();
    }

    // Ajout pour compatibilité avec ModernSimulatorFrame
    public boolean isConnected() {
        return isPhysicalConnection();
    }

    public void sendMessage(String message) {
        if (isPhysicalConnection()) {
            try {
                String payload = message + "\n";
                byte[] data = payload.getBytes(StandardCharsets.UTF_8);
                serialPort.writeBytes(data, data.length);
                System.out.println("[Radio] " + message);
            } catch (Exception e) {
                System.err.println("Erreur envoi: " + e.getMessage());
            }
        } else {
            System.out.println("[SIMU] >> " + message);
        }
    }

    /**
     * Envoie des coordonnées GPS.
     * En mode réel : Envoie uniquement les 8 octets (Lat, Lon) pour respecter le protocole du récepteur.
     * En mode simu : Affiche le nom et l'ID pour le debug.
     */
    public void sendGpsBinary(int vehicleId, String vehicleName, double latitude, double longitude) {
        if (isPhysicalConnection()) {
            try {
                // Protocole binaire : On envoie juste les coordonnées (8 bytes)
                // Si vous voulez envoyer l'ID au Micro:bit, il faudrait changer le protocole du récepteur aussi.
                ByteBuffer buffer = ByteBuffer.allocate(8);
                buffer.order(ByteOrder.LITTLE_ENDIAN);
                buffer.putFloat((float) latitude);
                buffer.putFloat((float) longitude);
                serialPort.writeBytes(buffer.array(), 8);
                // System.out.print("."); // Petit point pour dire "envoyé" sans polluer
            } catch (Exception e) {
                System.err.println("Erreur GPS: " + e.getMessage());
            }
        } else {
            // Mode console : Affichage détaillé avec le NOM
            System.out.printf("[SIMU GPS] %-10s (ID %d) : %.6f, %.6f%n", vehicleName, vehicleId, latitude, longitude);
        }
    }
}
