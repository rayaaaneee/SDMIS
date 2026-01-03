package com.microbit;

import com.fazecast.jSerialComm.SerialPort;

public class TestSimple {
    public static void main(String[] args) {
        System.out.println("=== TEST SIMPLE RÉCEPTION ===\n");

        String portName = args.length > 0 ? args[0] : "COM3";
        System.out.println("Port : " + portName);

        SerialPort port = SerialPort.getCommPort(portName);
        port.setBaudRate(115200);

        if (!port.openPort()) {
            System.err.println("✗ Impossible d'ouvrir " + portName);
            return;
        }

        System.out.println("✓ Port " + portName + " ouvert");
        System.out.println("▶ En attente...\n");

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
                                System.out.println("[" + timestamp + "] #" + count + " : " + buffer.toString());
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
