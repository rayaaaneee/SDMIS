package fr.cpe.sdmis.sim.gui;

import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.border.TitledBorder;
import java.awt.*;
import fr.cpe.sdmis.sim.model.Vehicle;
import fr.cpe.sdmis.sim.rabbitmq.RabbitMQPublisher;

public class VehicleOnBoardTablet extends JDialog {

    private final Vehicle vehicle;
    private final ModernSimulatorFrame mainFrame;

    // Données métiers simulées
    private static final String[] HOPITAUX = { "Edouard Herriot", "Lyon Sud", "Croix-Rousse", "Desgenettes", "Saint-Joseph" };
    private static final String[] TYPES_RENFORTS = { "Equipe Cynophile", "Equipe Plongée", "Groupe GRIMP", "Unité NRBC", "Renfort Incendie" };

    public VehicleOnBoardTablet(ModernSimulatorFrame owner, Vehicle vehicle, RabbitMQPublisher publisher) {
        super(owner, "Tablette Tactile - " + vehicle.getNomRadio(), false);
        this.vehicle = vehicle;
        this.mainFrame = owner;

        setSize(550, 750);
        setLocationRelativeTo(owner);
        setLayout(new BorderLayout());
        
        // HEADER
        JPanel header = new JPanel(new BorderLayout());
        header.setBackground(new Color(40, 44, 52));
        header.setBorder(new EmptyBorder(15, 15, 15, 15));
        JLabel title = new JLabel(vehicle.getNomRadio(), SwingConstants.CENTER);
        title.setFont(new Font("Segoe UI", Font.BOLD, 22));
        title.setForeground(Color.WHITE);
        JLabel sub = new JLabel("ID: " + vehicle.getDatabaseId() + " • " + vehicle.getImmatriculation(), SwingConstants.CENTER);
        sub.setFont(new Font("Segoe UI", Font.PLAIN, 14));
        sub.setForeground(new Color(171, 178, 191));
        header.add(title, BorderLayout.CENTER);
        header.add(sub, BorderLayout.SOUTH);
        add(header, BorderLayout.NORTH);

        // CONTENU
        JPanel content = new JPanel();
        content.setLayout(new BoxLayout(content, BoxLayout.Y_AXIS));
        content.setBorder(new EmptyBorder(10, 10, 10, 10));
        
        // --- 1. STATUTS RAPIDES ---
        JPanel statusPanel = createSection("Statut Rapide");
        JPanel quickStatus = new JPanel(new GridLayout(1, 2, 10, 0));
        quickStatus.add(createBtn("DISPONIBLE", new Color(76, 175, 80), "DISPO", "Caserne"));
        quickStatus.add(createBtn("INTERVENTION", new Color(244, 67, 54), "INTER", "Sur Lieux"));
        statusPanel.add(quickStatus);
        content.add(statusPanel);
        content.add(Box.createVerticalStrut(15));

        // --- 2. TRANSPORT HÔPITAL ---
        JPanel hostoPanel = createSection("Transport Victime");
        JPanel hostoForm = new JPanel(new BorderLayout(10, 0));
        JComboBox<String> comboHosto = new JComboBox<>(HOPITAUX);
        JButton btnGoHosto = new JButton("DÉPART HÔPITAL");
        btnGoHosto.setBackground(new Color(255, 152, 0));
        btnGoHosto.setForeground(Color.WHITE);
        
        btnGoHosto.addActionListener(e -> {
            String target = (String) comboHosto.getSelectedItem();
            mainFrame.sendIoTStatus(vehicle.getDatabaseId(), "HOPITAL", target);
        });
        
        hostoForm.add(comboHosto, BorderLayout.CENTER);
        hostoForm.add(btnGoHosto, BorderLayout.EAST);
        hostoPanel.add(new JLabel("Destination :"));
        hostoPanel.add(hostoForm);
        content.add(hostoPanel);
        content.add(Box.createVerticalStrut(15));

        // --- 3. GESTION EAU (SLIDER) ---
        JPanel waterPanel = createSection("Ravitaillement Eau");
        JSlider waterSlider = new JSlider(500, 4000, 1000);
        waterSlider.setMajorTickSpacing(1000);
        waterSlider.setMinorTickSpacing(500);
        waterSlider.setPaintTicks(true);
        waterSlider.setPaintLabels(true);
        
        JButton btnWater = new JButton("DEMANDER EAU");
        btnWater.setBackground(new Color(33, 150, 243));
        btnWater.setForeground(Color.WHITE);
        btnWater.addActionListener(e -> {
            int qty = waterSlider.getValue();
            mainFrame.sendIoTRequest(vehicle.getDatabaseId(), "EAU", qty, "Citerne Principale");
        });
        
        waterPanel.add(waterSlider);
        waterPanel.add(Box.createVerticalStrut(5));
        waterPanel.add(btnWater);
        content.add(waterPanel);
        content.add(Box.createVerticalStrut(15));

        // --- 4. RENFORTS SPÉCIAUX ---
        JPanel renfortPanel = createSection("Demande Renforts");
        JComboBox<String> comboRenfort = new JComboBox<>(TYPES_RENFORTS);
        JSpinner spinnerNb = new JSpinner(new SpinnerNumberModel(1, 1, 10, 1));
        
        JPanel formRenfort = new JPanel(new BorderLayout(10, 0));
        formRenfort.add(spinnerNb, BorderLayout.WEST);
        formRenfort.add(comboRenfort, BorderLayout.CENTER);
        
        JButton btnRenfort = new JButton("APPELER");
        btnRenfort.setBackground(new Color(103, 58, 183));
        btnRenfort.setForeground(Color.WHITE);
        btnRenfort.addActionListener(e -> {
            String type = (String) comboRenfort.getSelectedItem();
            int nb = (Integer) spinnerNb.getValue();
            mainFrame.sendIoTRequest(vehicle.getDatabaseId(), "RENFORT", nb, type);
        });
        
        JPanel container = new JPanel(new BorderLayout(5, 5));
        container.add(formRenfort, BorderLayout.CENTER);
        container.add(btnRenfort, BorderLayout.EAST);
        
        renfortPanel.add(new JLabel("Type d'unité :"));
        renfortPanel.add(container);
        content.add(renfortPanel);

        // Ajout ScrollPane
        add(new JScrollPane(content), BorderLayout.CENTER);
        
        // Footer état
        JLabel footer = new JLabel("Lien: " + (mainFrame.isMicrobitConnected() ? "RADIO (Actif)" : "SIMULATION"), SwingConstants.CENTER);
        footer.setBorder(new EmptyBorder(5,0,5,0));
        add(footer, BorderLayout.SOUTH);
    }

    private JPanel createSection(String title) {
        JPanel p = new JPanel();
        p.setLayout(new BoxLayout(p, BoxLayout.Y_AXIS));
        p.setBorder(new TitledBorder(null, title, TitledBorder.LEADING, TitledBorder.TOP, new Font("Segoe UI", Font.BOLD, 12)));
        return p;
    }

    private JButton createBtn(String text, Color bg, String code, String detail) {
        JButton btn = new JButton(text);
        btn.setBackground(bg);
        btn.setForeground(Color.WHITE);
        btn.setFont(new Font("Segoe UI", Font.BOLD, 12));
        btn.setFocusPainted(false);
        btn.setPreferredSize(new Dimension(0, 40));
        btn.addActionListener(e -> mainFrame.sendIoTStatus(vehicle.getDatabaseId(), code, detail));
        return btn;
    }
}