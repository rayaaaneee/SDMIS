package fr.cpe.sdmis.sim;

import fr.cpe.sdmis.sim.gui.ModernSimulatorFrame;

import javax.swing.*;

public class App {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            ModernSimulatorFrame frame = new ModernSimulatorFrame();
            frame.setVisible(true);
        });
    }
}

// Test Version 1