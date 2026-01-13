package fr.cpe.sdmis.sim.utils;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

import com.fazecast.jSerialComm.SerialPort;

public class MicrobitLink {

    private static final byte MSG_POS = 0x10;
    private static final byte MSG_REQ = 0x11;
    private static final byte MSG_STA = 0x12;

    private int sequenceNumber = 0;
    private SerialPort serialPort;
    private String portName = "Simulation";
    private Thread listenerThread;
    private volatile boolean listening = false;
    
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm:ss");

    public MicrobitLink() { }
    
    public void connect(String portName) {
        disconnect();
        try {
            this.portName = portName;
            serialPort = SerialPort.getCommPort(portName);
            
            // CONFIGURATION DU TEST QUI MARCHE
            serialPort.setBaudRate(115200);
            serialPort.setComPortParameters(115200, 8, SerialPort.ONE_STOP_BIT, SerialPort.NO_PARITY);
            serialPort.setComPortTimeouts(SerialPort.TIMEOUT_READ_SEMI_BLOCKING, 0, 0);

            if (serialPort.openPort()) {
                System.out.println("✅ CONNECTÉ USB: " + portName);
                startListener(); // On lance l'écouteur comme dans le Test
            } else {
                System.err.println("❌ Echec ouverture port " + portName);
            }
        } catch (Exception e) {
            System.err.println("Erreur connexion: " + e.getMessage());
        }
    }

    public void disconnect() {
        listening = false;
        if (serialPort != null) serialPort.closePort();
        serialPort = null;
        System.out.println("🔌 DÉCONNECTÉ");
    }

    public boolean isPhysicalConnection() {
        return serialPort != null && serialPort.isOpen();
    }

    // Thread qui vide le buffer de réception (Copie de ResponseListener du Test)
    private void startListener() {
        listening = true;
        listenerThread = new Thread(() -> {
            while (listening && isPhysicalConnection()) {
                try {
                    if (serialPort.bytesAvailable() > 0) {
                        byte[] buffer = new byte[serialPort.bytesAvailable()];
                        serialPort.readBytes(buffer, buffer.length);
                        // On lit juste pour vider, comme le fait le Test (qui affiche parfois les ACKs)
                    }
                    Thread.sleep(10);
                } catch (Exception e) {}
            }
        });
        listenerThread.start();
    }

    private synchronized int getNextSequence() {
        sequenceNumber++;
        if (sequenceNumber > 65535) sequenceNumber = 1;
        return sequenceNumber;
    }

    private void sendBytes(byte[] data, String type, int seq, int id) {
        String time = LocalTime.now().format(TIME_FMT);
        if (isPhysicalConnection()) {
            try {
                serialPort.writeBytes(data, data.length);
                serialPort.flushIOBuffers(); // EXACTEMENT COMME DANS LE FICHIER TEST
                
                //System.out.printf("📤 [%s] [USB] %s | Seq:%d | ID:%d | %d bytes%n", 
                    //time, type, seq, id, data.length);
            } catch (Exception e) {
                disconnect();
            }
        } else {
            //System.out.printf("💻 [%s] [SIMU] %s | Seq:%d | ID:%d%n", time, type, seq, id);
        }
    }

    // --- CORRECTION STRICTE DES FORMATS (ALIGNEMENT C++) ---

    public void sendPosMessage(int vehicleId, double lat, double lon) {
        int seq = getNextSequence();
        // Le test utilise 16 bytes pour POS
        ByteBuffer b = ByteBuffer.allocate(16).order(ByteOrder.LITTLE_ENDIAN);
        
        b.put(MSG_POS);             // 1 byte
        b.put((byte) 0);            // 1 byte PADDING (C'était ça le problème !)
        b.putShort((short) seq);    // 2 bytes
        b.putFloat((float)lat);     // 4 bytes
        b.putFloat((float)lon);     // 4 bytes
        b.putInt(vehicleId);        // 4 bytes (Le test utilise putInt pour POS)
        
        sendBytes(b.array(), "POS", seq, vehicleId);
    }

    public void sendReqMessage(int vehicleId, byte code, int qty) {
        int seq = getNextSequence();
        // Le test utilise 10 bytes pour REQ
        ByteBuffer b = ByteBuffer.allocate(10).order(ByteOrder.LITTLE_ENDIAN);
        
        b.put(MSG_REQ);                     // 1 byte
        b.putShort((short) seq);            // 2 bytes
        b.putShort((short) vehicleId);      // 2 bytes (Le test utilise putShort ici)
        b.put(code);                        // 1 byte
        b.putShort((short) qty);            // 2 bytes
        b.putShort((short) 0);              // 2 bytes PADDING
        
        sendBytes(b.array(), "REQ", seq, vehicleId);
    }

    public void sendStaMessage(int vehicleId, byte status, byte info) {
        int seq = getNextSequence();
        // Le test utilise 8 bytes pour STA
        ByteBuffer b = ByteBuffer.allocate(8).order(ByteOrder.LITTLE_ENDIAN);
        
        b.put(MSG_STA);                     // 1 byte
        b.putShort((short) seq);            // 2 bytes
        b.putShort((short) vehicleId);      // 2 bytes
        b.put(status);                      // 1 byte
        b.put(info);                        // 1 byte
        b.put((byte) 0);                    // 1 byte PADDING
        
        sendBytes(b.array(), "STA", seq, vehicleId);
    }
}