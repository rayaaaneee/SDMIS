-- ============================================================
-- 0. NETTOYAGE (Ordre précis pour respecter les contraintes FK)
-- ============================================================
DROP TABLE IF EXISTS intervention_vehicule CASCADE;
DROP TABLE IF EXISTS intervention CASCADE;
DROP TABLE IF EXISTS historique_incident CASCADE;
DROP TABLE IF EXISTS incident_specialite CASCADE;
DROP TABLE IF EXISTS incident CASCADE;
DROP TABLE IF EXISTS vehicule_position CASCADE;
DROP TABLE IF EXISTS vehicule_specialite CASCADE;
DROP TABLE IF EXISTS materiel_embarque CASCADE;
DROP TABLE IF EXISTS vehicule CASCADE;
DROP TABLE IF EXISTS utilisateur CASCADE;
DROP TABLE IF EXISTS regle_engagement CASCADE;
DROP TABLE IF EXISTS type_incident CASCADE;
DROP TABLE IF EXISTS specialite CASCADE;
DROP TABLE IF EXISTS obstacle_voirie CASCADE;
DROP TABLE IF EXISTS point_eau CASCADE;
DROP TABLE IF EXISTS lieu_risque CASCADE;
DROP TABLE IF EXISTS hopital CASCADE;
DROP TABLE IF EXISTS caserne CASCADE;

-- ============================================================
-- 1. INFRASTRUCTURE & LIEUX (Le Terrain)
-- ============================================================

CREATE TABLE caserne (
    caserne_id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    capacite_parking INT DEFAULT 10
);

CREATE TABLE hopital (
    hopital_id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    gere_grands_brules BOOLEAN DEFAULT FALSE,
    gere_traumatologie BOOLEAN DEFAULT TRUE
);

CREATE TABLE lieu_risque (
    lieu_id SERIAL PRIMARY KEY,
    nom VARCHAR(100),
    type VARCHAR(50), -- 'SEVESO', 'ERP', 'EHPAD'
    risque_particulier VARCHAR(255),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL
);

CREATE TABLE point_eau (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50), -- 'POTEAU', 'BOUCHE'
    debit_m3h INT,
    en_service BOOLEAN DEFAULT TRUE,
    lat DOUBLE PRECISION NOT NULL,
    long DOUBLE PRECISION NOT NULL
);

CREATE TABLE obstacle_voirie (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50), -- 'PONT', 'TUNNEL', 'ROUTE_BARREE'
    valeur_limite DOUBLE PRECISION, -- ex: 2.5 (mètres ou tonnes)
    lat DOUBLE PRECISION NOT NULL,
    long DOUBLE PRECISION NOT NULL
);

-- ============================================================
-- 2. RÉFÉRENTIELS (Les Règles du Jeu)
-- ============================================================

CREATE TABLE type_incident (
    type_id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    categorie VARCHAR(50) -- 'INCENDIE', 'SAP', 'ROUTIER'
);

CREATE TABLE regle_engagement (
    regle_id SERIAL PRIMARY KEY,
    type_incident_id INT NOT NULL REFERENCES type_incident(type_id),
    eau_requise INT DEFAULT 0,
    echelle_requise BOOLEAN DEFAULT FALSE,
    medecin_requis BOOLEAN DEFAULT FALSE,
    pompiers_min INT DEFAULT 2
);

CREATE TABLE specialite (
    code VARCHAR(50) PRIMARY KEY, -- 'GRIMP', 'RCH', 'PLG'
    nom VARCHAR(100)
);

-- ============================================================
-- 3. RESSOURCES (L'Offre)
-- ============================================================

CREATE TABLE utilisateur (
    utilisateur_id SERIAL PRIMARY KEY,
    caserne_id INT REFERENCES caserne(caserne_id),
    username VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'USER',
    nom VARCHAR(100),
    prenom VARCHAR(100)
);

CREATE TABLE vehicule (
    vehicule_id SERIAL PRIMARY KEY,
    caserne_id INT NOT NULL REFERENCES caserne(caserne_id),
    immatriculation VARCHAR(20) UNIQUE NOT NULL,
    nom_radio VARCHAR(50), 
    
    -- État dynamique
    statut VARCHAR(50) DEFAULT 'CASERNE',
    disponibilite BOOLEAN DEFAULT TRUE,
    
    -- Caractéristiques physiques (Gabarit)
    hauteur DOUBLE PRECISION, 
    poids DOUBLE PRECISION,
    
    -- Capacités Opérationnelles (Jauges)
    capacite_eau INT DEFAULT 0,
    portee_echelle INT DEFAULT 0,
    est_medicalise BOOLEAN DEFAULT FALSE,
    
    -- C'est ici qu'était l'erreur : ajout explicite de la colonne
    places_assis INT DEFAULT 2,
    
    equipage_actuel INT DEFAULT 0,
    
    -- Position GPS (Temps réel)
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION
);

CREATE TABLE materiel_embarque (
    materiel_id SERIAL PRIMARY KEY,
    vehicule_id INT NOT NULL REFERENCES vehicule(vehicule_id) ON DELETE CASCADE,
    nom VARCHAR(100),
    quantite INT DEFAULT 1
);

CREATE TABLE vehicule_specialite (
    id VARCHAR(50) PRIMARY KEY,
    vehicule_id INT NOT NULL REFERENCES vehicule(vehicule_id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL REFERENCES specialite(code) ON DELETE CASCADE
);

CREATE TABLE vehicule_position (
    pos_id SERIAL PRIMARY KEY,
    vehicule_id INT NOT NULL REFERENCES vehicule(vehicule_id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 4. OPÉRATIONNEL (La Demande & L'Action)
-- ============================================================

CREATE TABLE incident (
    incident_id SERIAL PRIMARY KEY,
    type_incident_id INT NOT NULL REFERENCES type_incident(type_id),
    lieu_risque_id INT REFERENCES lieu_risque(lieu_id),
    
    description VARCHAR(255),
    statut VARCHAR(50) DEFAULT 'SIGNALE',
    gravite INT DEFAULT 1,
    
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    
    besoin_eau INT DEFAULT 0,
    besoin_echelle BOOLEAN DEFAULT FALSE,
    besoin_medecin BOOLEAN DEFAULT FALSE,
    besoin_desincarceration BOOLEAN DEFAULT FALSE,
    
    timestamp_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE incident_specialite (
    id VARCHAR(50) PRIMARY KEY,
    incident_id INT NOT NULL REFERENCES incident(incident_id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL REFERENCES specialite(code) ON DELETE CASCADE
);

CREATE TABLE historique_incident (
    historique_id SERIAL PRIMARY KEY,
    incident_id INT NOT NULL REFERENCES incident(incident_id) ON DELETE CASCADE,
    ancien_statut VARCHAR(50),
    nouveau_statut VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE intervention (
    intervention_id SERIAL PRIMARY KEY,
    incident_id INT NOT NULL REFERENCES incident(incident_id),
    hopital_destination_id INT REFERENCES hopital(hopital_id),
    
    date_debut TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_fin TIMESTAMP,
    statut VARCHAR(50) DEFAULT 'EN_COURS'
);

CREATE TABLE intervention_vehicule (
    intervention_id INT NOT NULL REFERENCES intervention(intervention_id),
    vehicule_id INT NOT NULL REFERENCES vehicule(vehicule_id),
    
    role_operationnel VARCHAR(50),
    
    date_depart TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_arrivee TIMESTAMP,
    date_depart_hopital TIMESTAMP,
    date_liberation TIMESTAMP,
    
    PRIMARY KEY (intervention_id, vehicule_id)
);

-- ============================================================
-- 5. JEU DE DONNÉES (SEED)
-- ============================================================

-- A. Spécialités
<<<<<<< HEAD
-- INSERT INTO specialite (code, nom) VALUES
-- ('GRIMP', 'Intervention en Milieu Périlleux'),
-- ('RCH', 'Risques Chimiques'),
-- ('PLG', 'Plongée'),
-- ('RAD', 'Radiologique');
--
-- -- B. Infrastructure (Lyon)
-- INSERT INTO caserne (nom, latitude, longitude) VALUES
-- ('Caserne Lyon-Confluence', 45.740, 4.819),
-- ('Caserne Lyon-Rochat', 45.750, 4.850),
-- ('Caserne Villeurbanne-Cusset', 45.760, 4.890);
--
-- INSERT INTO hopital (nom, latitude, longitude, gere_grands_brules, gere_traumatologie) VALUES
-- ('Hôpital Edouard Herriot', 45.743, 4.877, TRUE, TRUE),
-- ('Hôpital Lyon Sud', 45.696, 4.805, FALSE, TRUE);
--
-- INSERT INTO point_eau (id, type, debit_m3h, lat, long) VALUES
-- ('PEI-001', 'POTEAU', 60, 45.741, 4.820),
-- ('PEI-002', 'BOUCHE', 120, 45.756, 4.832);
--
-- INSERT INTO obstacle_voirie (id, type, valeur_limite, lat, long) VALUES
-- ('OBS-001', 'PONT', 2.6, 45.748, 4.826);
--
-- -- C. Référentiel Incidents
-- INSERT INTO type_incident (nom, categorie) VALUES
-- ('Feu Appartement', 'INCENDIE'),
-- ('Malaise Cardiaque', 'SAP'),
-- ('Accident Route', 'ROUTIER'),
-- ('Fuite Produit Chimique', 'TECHNIQUE');
--
-- -- Règles d'engagement
-- INSERT INTO regle_engagement (type_incident_id, eau_requise, echelle_requise, pompiers_min)
-- VALUES (1, 2000, TRUE, 6);
--
-- INSERT INTO regle_engagement (type_incident_id, medecin_requis, pompiers_min)
-- VALUES (2, TRUE, 3);
--
-- -- D. Véhicules (La Flotte)
-- -- FPT à Confluence
-- INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, capacite_eau, places_assis, hauteur, latitude, longitude)
-- VALUES ('AB-123-CD', 'FPT-CONF', 1, 3000, 6, 3.2, 45.740, 4.819);
--
-- -- EPA à Rochat
-- INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, portee_echelle, places_assis, hauteur, latitude, longitude)
-- VALUES ('EF-456-GH', 'EPA-ROCH', 2, 30, 2, 3.5, 45.750, 4.850);
--
-- -- VLM à Villeurbanne
-- INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, est_medicalise, places_assis, hauteur, latitude, longitude)
-- VALUES ('IJ-789-KL', 'VLM-VIL', 3, TRUE, 2, 1.8, 45.760, 4.890);
--
-- -- VIRT (Véhicule Risques Techno)
-- INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, hauteur, latitude, longitude)
-- VALUES ('XX-000-ZZ', 'VIRT-01', 1, 3.0, 45.740, 4.819);
--
-- -- E. Attribution Spécialité
-- INSERT INTO vehicule_specialite (id, vehicule_id, code)
-- VALUES ('VSPEC-01', 4, 'RCH');
=======
INSERT INTO specialite (code, nom) VALUES
('GRIMP', 'Intervention en Milieu Périlleux'),
('RCH', 'Risques Chimiques'),
('PLG', 'Plongée'),
('RAD', 'Radiologique');

-- B. Infrastructure (Lyon)
INSERT INTO caserne (nom, latitude, longitude) VALUES
('Caserne Lyon-Confluence', 45.740, 4.819),
('Caserne Lyon-Rochat', 45.750, 4.850),
('Caserne Villeurbanne-Cusset', 45.760, 4.890);

INSERT INTO hopital (nom, latitude, longitude, gere_grands_brules, gere_traumatologie) VALUES
('Hôpital Edouard Herriot', 45.743, 4.877, TRUE, TRUE),
('Hôpital Lyon Sud', 45.696, 4.805, FALSE, TRUE);

INSERT INTO point_eau (id, type, debit_m3h, lat, long) VALUES
('PEI-001', 'POTEAU', 60, 45.741, 4.820),
('PEI-002', 'BOUCHE', 120, 45.756, 4.832);

INSERT INTO obstacle_voirie (id, type, valeur_limite, lat, long) VALUES
('OBS-001', 'PONT', 2.6, 45.748, 4.826);

-- C. Référentiel Incidents
INSERT INTO type_incident (nom, categorie) VALUES
('Feu Appartement', 'INCENDIE'),
('Malaise Cardiaque', 'SAP'),
('Accident Route', 'ROUTIER'),
('Fuite Produit Chimique', 'TECHNIQUE');

-- Règles d'engagement
INSERT INTO regle_engagement (type_incident_id, eau_requise, echelle_requise, pompiers_min)
VALUES (1, 2000, TRUE, 6);

INSERT INTO regle_engagement (type_incident_id, medecin_requis, pompiers_min)
VALUES (2, TRUE, 3);

-- D. Véhicules (La Flotte)
-- FPT à Confluence
INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, capacite_eau, places_assis, hauteur, latitude, longitude)
VALUES ('AB-123-CD', 'FPT-CONF', 1, 3000, 6, 3.2, 45.740, 4.819);

-- EPA à Rochat
INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, portee_echelle, places_assis, hauteur, latitude, longitude)
VALUES ('EF-456-GH', 'EPA-ROCH', 2, 30, 2, 3.5, 45.750, 4.850);

-- VLM à Villeurbanne
INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, est_medicalise, places_assis, hauteur, latitude, longitude)
VALUES ('IJ-789-KL', 'VLM-VIL', 3, TRUE, 2, 1.8, 45.760, 4.890);

-- VIRT (Véhicule Risques Techno)
INSERT INTO vehicule (immatriculation, nom_radio, caserne_id, hauteur, latitude, longitude)
VALUES ('XX-000-ZZ', 'VIRT-01', 1, 3.0, 45.740, 4.819);

-- E. Attribution Spécialité
INSERT INTO vehicule_specialite (id, vehicule_id, code)
VALUES ('VSPEC-01', 4, 'RCH');

-- F. Utilisateurs de test
INSERT INTO utilisateur (caserne_id, username, role, nom, prenom) VALUES
(1, 'admin', 'ADMIN', 'Administrateur', 'Système'),
(1, 'chef1', 'CHEF', 'Dupont', 'Jean'),
(2, 'operateur1', 'USER', 'Martin', 'Pierre');
>>>>>>> simulation-JAVA
