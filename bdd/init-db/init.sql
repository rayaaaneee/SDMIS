-- 1. Table UTILISATEUR (Pour lier avec Keycloak)
CREATE TABLE utilisateur (
    utilisateur_id VARCHAR(50) PRIMARY KEY, -- ID Keycloak (UUID)
    nom VARCHAR(100),
    prenom VARCHAR(100),
    role VARCHAR(50),
    actif BOOLEAN DEFAULT TRUE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table INCIDENT (Le point de départ)
CREATE TABLE incident (
    incident_id SERIAL PRIMARY KEY,
    type VARCHAR(100),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    gravite INT,
    statut VARCHAR(50),
    timestamp_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Table HISTORIQUE_INCIDENT (Pour la traçabilité)
CREATE TABLE historique_incident (
    historique_id SERIAL PRIMARY KEY,
    incident_id INT NOT NULL,
    ancien_statut VARCHAR(50),
    nouveau_statut VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hist_incident FOREIGN KEY (incident_id) REFERENCES incident(incident_id)
);

-- 4. Table INTERVENTION (La réponse à l'incident)
CREATE TABLE intervention (
    intervention_id SERIAL PRIMARY KEY,
    incident_id INT NOT NULL,
    heure_debut TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    heure_fin TIMESTAMP,
    statut VARCHAR(50),
    decision_auto BOOLEAN,
    CONSTRAINT fk_interv_incident FOREIGN KEY (incident_id) REFERENCES incident(incident_id)
);

-- 5. Table VEHICULE (Le parc matériel)
CREATE TABLE vehicule (
    vehicule_id SERIAL PRIMARY KEY,
    type VARCHAR(50),
    disponibilite BOOLEAN,
    statut VARCHAR(50)
);

-- 6. Table VEHICULE_POSITION (Données IoT / GPS)
CREATE TABLE vehicule_position (
    pos_id SERIAL PRIMARY KEY,
    vehicule_id INT NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pos_vehicule FOREIGN KEY (vehicule_id) REFERENCES vehicule(vehicule_id)
);

-- 7. Table INTERVENTION_VEHICULE (La liaison Ressources <-> Intervention)
CREATE TABLE intervention_vehicule (
    intervention_id INT NOT NULL,
    vehicule_id INT NOT NULL,
    role_intervention VARCHAR(50),
    date_depart TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_arrivee TIMESTAMP,
    PRIMARY KEY (intervention_id, vehicule_id),
    CONSTRAINT fk_iv_interv FOREIGN KEY (intervention_id) REFERENCES intervention(intervention_id),
    CONSTRAINT fk_iv_vehic FOREIGN KEY (vehicule_id) REFERENCES vehicule(vehicule_id)
);