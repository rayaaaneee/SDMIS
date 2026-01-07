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

INSERT INTO caserne (nom, latitude, longitude, capacite_parking) VALUES
('Caserne Lyon Cordeliers', 45.7640, 4.8357, 15),
('Caserne Part-Dieu', 45.7597, 4.8567, 12),
('Caserne Vaise', 45.7801, 4.8041, 10),
('Caserne Gerland', 45.7267, 4.8280, 10),
('Caserne Duchère', 45.7867, 4.8063, 8),
('Caserne Villeurbanne', 45.7670, 4.8827, 12),
('Caserne Vénissieux', 45.6950, 4.8890, 10),
('Caserne Caluire', 45.7945, 4.8390, 8);
