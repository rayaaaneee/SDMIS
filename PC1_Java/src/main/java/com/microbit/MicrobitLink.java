package com.microbit;

import com.fazecast.jSerialComm.SerialPort;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;

/**
 * Classe de communication série avec un micro:bit
 */
public class MicrobitLink {
    private SerialPort serialPort;
    private PrintWriter writer;
    private BufferedReader reader;
    private boolean isOpen = false;

    /**
     * Crée une connexion avec le micro:bit sur le port spécifié
     * @param portName Nom du port (ex: "COM4")
     */
    public MicrobitLink(String portName) {
        try {
            // Trouver le port série
            serialPort = SerialPort.getCommPort(portName);
            
            // Configuration : 115200 bauds, 8 bits, 1 stop bit, no parity
            serialPort.setBaudRate(115200);
            serialPort.setNumDataBits(8);
            serialPort.setNumStopBits(1);
            serialPort.setParity(SerialPort.NO_PARITY);
            
            // Ouvrir le port
            if (serialPort.openPort()) {
                System.out.println("✓ Port " + portName + " ouvert avec succès");
                
                // Configurer les flux d'entrée/sortie
                writer = new PrintWriter(serialPort.getOutputStream(), true);
                reader = new BufferedReader(
                    new InputStreamReader(serialPort.getInputStream(), StandardCharsets.UTF_8)
                );
                
                isOpen = true;
                
                // Attendre que le micro:bit soit prêt
                Thread.sleep(2000);
                System.out.println("✓ Micro:bit prêt");
            } else {
                System.err.println("✗ Impossible d'ouvrir le port " + portName);
                System.err.println("  Vérifiez que le port n'est pas utilisé par un autre programme");
            }
        } catch (Exception e) {
            System.err.println("✗ Erreur lors de l'ouverture du port : " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Envoie un message texte au micro:bit
     * @param msg Message à envoyer (le \n sera ajouté automatiquement)
     */
    public void sendMessage(String msg) {
        if (!isOpen) {
            System.err.println("✗ Port série non ouvert, impossible d'envoyer : " + msg);
            return;
        }
        
        try {
            // Ajouter \n si absent
            if (!msg.endsWith("\n")) {
                msg = msg + "\n";
            }
            
            writer.print(msg);
            writer.flush();
            
        } catch (Exception e) {
            System.err.println("✗ Erreur lors de l'envoi : " + e.getMessage());
        }
    }

    /**
     * Envoie un entier au micro:bit
     * @param value Valeur à envoyer
     */
    public void sendInt(int value) {
        sendMessage(String.valueOf(value));
    }

    /**
     * Envoie un message formaté TYPE;VALEUR
     * @param type Type de message (ex: "SPEED", "TEMP")
     * @param value Valeur à envoyer
     */
    public void sendFormattedMessage(String type, int value) {
        sendMessage(type + ";" + value);
    }

    /**
     * Lit une ligne depuis le micro:bit (bloquant)
     * @return La ligne lue, ou null si erreur
     */
    public String readLine() {
        if (!isOpen) {
            System.err.println("✗ Port série non ouvert");
            return null;
        }
        
        try {
            if (reader.ready()) {
                return reader.readLine();
            }
        } catch (Exception e) {
            System.err.println("✗ Erreur lors de la lecture : " + e.getMessage());
        }
        
        return null;
    }

    /**
     * Vérifie si des données sont disponibles
     * @return true si des données peuvent être lues
     */
    public boolean hasData() {
        if (!isOpen) return false;
        
        try {
            return reader.ready();
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Vérifie si le port est ouvert
     * @return true si la connexion est active
     */
    public boolean isConnected() {
        return isOpen && serialPort.isOpen();
    }

    /**
     * Ferme proprement la connexion
     */
    public void close() {
        if (isOpen) {
            try {
                if (writer != null) writer.close();
                if (reader != null) reader.close();
                if (serialPort != null) serialPort.closePort();
                
                isOpen = false;
                System.out.println("✓ Port série fermé");
            } catch (Exception e) {
                System.err.println("✗ Erreur lors de la fermeture : " + e.getMessage());
            }
        }
    }

    /**
     * Liste tous les ports série disponibles sur le système
     */
    public static void listAvailablePorts() {
        SerialPort[] ports = SerialPort.getCommPorts();
        
        if (ports.length == 0) {
            System.out.println("Aucun port série détecté");
        } else {
            System.out.println("\n=== Ports série disponibles ===");
            for (int i = 0; i < ports.length; i++) {
                System.out.println((i + 1) + ". " + ports[i].getSystemPortName() 
                    + " - " + ports[i].getDescriptivePortName());
            }
            System.out.println("================================\n");
        }
    }
}
