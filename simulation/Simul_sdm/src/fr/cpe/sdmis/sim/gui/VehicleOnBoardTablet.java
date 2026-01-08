package fr.cpe.sdmis.sim.gui;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.Frame;
import java.awt.GridLayout;
import java.util.Random;

import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JDialog;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.border.EmptyBorder;

import fr.cpe.sdmis.sim.model.Vehicle;
import fr.cpe.sdmis.sim.rabbitmq.RabbitMQPublisher;

public class VehicleOnBoardTablet extends JDialog {

    private final Vehicle vehicle;
    private final RabbitMQPublisher publisher;
    private final Random random = new Random();
    private int seqId = 0;

    public VehicleOnBoardTablet(Frame owner, Vehicle vehicle, RabbitMQPublisher publisher) {
        super(owner, "Tablette Embarquée - " + vehicle.getId(), false);
        this.vehicle = vehicle;
        this.publisher = publisher;

        setSize(500, 400);
        setLocationRelativeTo(owner);
        setLayout(new BorderLayout());

        JPanel headerPanel = new JPanel(new FlowLayout(FlowLayout.CENTER));
        headerPanel.setBackground(Color.DARK_GRAY);
        JLabel title = new JLabel("UNITÉ : " + vehicle.getId());
        title.setForeground(Color.WHITE);
        title.setFont(new Font("Arial", Font.BOLD, 18));
        headerPanel.add(title);
        add(headerPanel, BorderLayout.NORTH);

        JPanel gridPanel = new JPanel(new GridLayout(3, 2, 10, 10));
        gridPanel.setBorder(new EmptyBorder(10, 10, 10, 10));
        gridPanel.setBackground(Color.LIGHT_GRAY);

        // --- CORRECTION 1 : Utiliser setStatut et setDisponibilite ---
        gridPanel.add(createBigButton("SUR LIEUX", new Color(52, 152, 219), e -> {
            envoyerMessage("STA", "INT", "ARRIVE_SUR_SITE");
            vehicle.setStatut("SUR_LIEUX"); // String au lieu d'Enum
            vehicle.setDisponibilite(false);
        }));

        // --- CORRECTION 2 : Utiliser setStatut et setDisponibilite ---
        gridPanel.add(createBigButton("FIN MISSION", new Color(46, 204, 113), e -> {
            envoyerMessage("STA", "DIS", "RETOUR_CASERNE");
            vehicle.setStatut("DISPONIBLE"); // String au lieu d'Enum
            vehicle.setDisponibilite(true);
        }));

        gridPanel.add(createBigButton("BESOIN EAU", new Color(230, 126, 34), e -> {
            envoyerMessage("REQ", "EAU", "1000L");
        }));

        gridPanel.add(createBigButton("URGENCES MED", new Color(231, 76, 60), e -> {
            envoyerMessage("REQ", "MED", "URGENT");
        }));

        gridPanel.add(createBigButton("RADIO OK", Color.GRAY, e -> {
            envoyerMessage("MSG", "INFO", "RAS");
        }));

        gridPanel.add(createBigButton("VERS HÔPITAL", new Color(155, 89, 182), e -> {
            envoyerMessage("STA", "HOS", "DEPART_HOPITAL");
            vehicle.setStatut("EN_TRANSPORT");
            vehicle.setDisponibilite(false);
        }));

        add(gridPanel, BorderLayout.CENTER);
    }

    private JButton createBigButton(String text, Color color, java.awt.event.ActionListener action) {
        JButton btn = new JButton(text);
        btn.setFont(new Font("Arial", Font.BOLD, 16));
        btn.setBackground(color);
        btn.setForeground(Color.WHITE);
        btn.setFocusPainted(false);
        btn.setBorder(BorderFactory.createLineBorder(Color.DARK_GRAY, 2));
        btn.addActionListener(action);
        return btn;
    }

    private void envoyerMessage(String opCode, String subType, String value) {
        seqId++;
        String payload = String.format("%s|%s", subType, value);
        String message = String.format("%s|%d|%s|%s", opCode, seqId, vehicle.getId(), payload);
        
        System.out.println("[TABLETTE] Action : " + message);
        
        // --- MODIFICATION ICI ---
        // Vérifier si on est en mode "Réel" (Micro:bit) ou "Simu" (RabbitMQ)
        
        ModernSimulatorFrame mainFrame = (ModernSimulatorFrame) this.getOwner();
        
        if (mainFrame.isMicrobitConnected()) {
            System.out.println(">> Envoi via RADIO (Micro:bit) ");
            mainFrame.sendMessageToMicrobit(message);
            
            // Feedback visuel (Optionnel : petit popup ou log)
            // JOptionPane.showMessageDialog(this, "Message envoyé par Radio !", "Radio", JOptionPane.INFORMATION_MESSAGE);
        } else {
            System.out.println(">> (Simulation) ");
            //publisher.publishMessage(message); 
        }
    }
}
