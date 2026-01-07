package fr.cpe.sdmis.sim.utils;

import java.io.PrintWriter;

import com.fazecast.jSerialComm.SerialPort;

public class MicrobitLink {

    private SerialPort serialPort;
    private boolean isConnected = false;

    public MicrobitLink(String portDescriptor) {
        try {
            serialPort = SerialPort.getCommPort(portDescriptor);
            serialPort.setBaudRate(115200); // Vitesse standard Micro:bit
            serialPort.setNumDataBits(8);
            serialPort.setNumStopBits(1);
            serialPort.setParity(SerialPort.NO_PARITY);

            if (serialPort.openPort()) {
                System.out.println("Micro:bit connecté sur " + portDescriptor);
                isConnected = true;
                // Laisser le temps au port de s'initialiser (DTR)
                try {
                    Thread.sleep(2000);
                } catch (Exception e) {
                }
            } else {
                System.err.println("Échec connexion Micro:bit sur " + portDescriptor);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void sendMessage(String message) {
        if (isConnected && serialPort != null) {
            try {
                PrintWriter output = new PrintWriter(serialPort.getOutputStream());
                output.print(message + "\n"); // Important: \n pour valider l'envoi
                output.flush();
                System.out.println("[Micro:bit] Envoyé : " + message);
            } catch (Exception e) {
                System.err.println("Erreur envoi Micro:bit : " + e.getMessage());
                isConnected = false;
                serialPort.closePort();
            }
        } else {
            System.err.println("Tentative d'envoi sans connexion Micro:bit");
        }
    }

    public void close() {
        if (serialPort != null && serialPort.isOpen()) {
            serialPort.closePort();
        }
        isConnected = false;
    }

    public boolean isConnected() {
        return isConnected;
    }

    // Récupérer la liste des ports dispo pour le menu
    public static SerialPort[] getAvailablePorts() {
        return SerialPort.getCommPorts();
    }
}
