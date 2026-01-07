-- Idempotent seed for casernes (runs on each API start)
-- Uses WHERE NOT EXISTS to avoid duplicates

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Lyon Cordeliers', 45.7640, 4.8357, 15
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Lyon Cordeliers');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Part-Dieu', 45.7597, 4.8567, 12
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Part-Dieu');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Vaise', 45.7801, 4.8041, 10
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Vaise');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Gerland', 45.7267, 4.8280, 10
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Gerland');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Duchère', 45.7867, 4.8063, 8
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Duchère');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Villeurbanne', 45.7670, 4.8827, 12
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Villeurbanne');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Vénissieux', 45.6950, 4.8890, 10
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Vénissieux');

INSERT INTO caserne (nom, latitude, longitude, capacite_parking)
SELECT 'Caserne Caluire', 45.7945, 4.8390, 8
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE nom = 'Caserne Caluire');

-- Idempotent seed for vehicules (runs on each API start)
-- Uses WHERE NOT EXISTS to avoid duplicates

-- Caserne Lyon Cordeliers (ID: 1)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 1, 'FPT-001-69', 'FOURGON-POMPE-TONNE-01', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7640, 4.8357
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-001-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 1, 'EPA-001-69', 'ECHELLE-PIVOTANTE-AUTO-01', 'CASERNE', true, 500, 30, false, 3, 0, 45.7640, 4.8357
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'EPA-001-69');

-- Caserne Part-Dieu (ID: 2)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 2, 'FPT-002-69', 'FOURGON-POMPE-TONNE-02', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7597, 4.8567
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-002-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 2, 'VSAV-001-69', 'VSAV-01', 'CASERNE', true, 0, 0, true, 3, 0, 45.7597, 4.8567
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-001-69');

-- Caserne Vaise (ID: 3)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 3, 'FPT-003-69', 'FOURGON-POMPE-TONNE-03', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7801, 4.8041
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-003-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 3, 'CCF-001-69', 'CAMION-CITERNE-FEUX-01', 'CASERNE', true, 8000, 0, false, 3, 0, 45.7801, 4.8041
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'CCF-001-69');

-- Caserne Gerland (ID: 4)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 4, 'FPT-004-69', 'FOURGON-POMPE-TONNE-04', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7267, 4.8280
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-004-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 4, 'VSAV-002-69', 'VSAV-02', 'CASERNE', true, 0, 0, true, 3, 0, 45.7267, 4.8280
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-002-69');

-- Caserne Duchère (ID: 5)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 5, 'FPT-005-69', 'FOURGON-POMPE-TONNE-05', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7867, 4.8063
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-005-69');

-- Caserne Villeurbanne (ID: 6)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 6, 'FPT-006-69', 'FOURGON-POMPE-TONNE-06', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7670, 4.8827
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-006-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 6, 'EPA-002-69', 'ECHELLE-PIVOTANTE-AUTO-02', 'CASERNE', true, 500, 30, false, 3, 0, 45.7670, 4.8827
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'EPA-002-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 6, 'VSAV-003-69', 'VSAV-03', 'CASERNE', true, 0, 0, true, 3, 0, 45.7670, 4.8827
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-003-69');

-- Caserne Vénissieux (ID: 7)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 7, 'FPT-007-69', 'FOURGON-POMPE-TONNE-07', 'CASERNE', true, 3000, 0, false, 6, 0, 45.6950, 4.8890
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-007-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 7, 'CCF-002-69', 'CAMION-CITERNE-FEUX-02', 'CASERNE', true, 8000, 0, false, 3, 0, 45.6950, 4.8890
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'CCF-002-69');

-- Caserne Caluire (ID: 8)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 8, 'FPT-008-69', 'FOURGON-POMPE-TONNE-08', 'CASERNE', true, 3000, 0, false, 6, 0, 45.7945, 4.8390
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-008-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, statut, disponibilite, capacite_eau, portee_echelle, est_medicalise, places_assis, equipage_actuel, latitude, longitude)
SELECT 8, 'VSAV-004-69', 'VSAV-04', 'CASERNE', true, 0, 0, true, 3, 0, 45.7945, 4.8390
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-004-69');