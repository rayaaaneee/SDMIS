package fr.cpe.sdmis.sim;

import fr.cpe.sdmis.sim.gui.SimulatorFrame;

import javax.swing.*;

public class App {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            SimulatorFrame frame = new SimulatorFrame();
            frame.setVisible(true);
        });
    }
}
