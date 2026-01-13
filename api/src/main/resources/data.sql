-- Idempotent seed for casernes (runs on each API start)
-- Uses WHERE NOT EXISTS to avoid duplicates

-- Seed type_incident table first
INSERT INTO type_incident (nom, categorie)
SELECT 'fire', 'fire'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'fire');

INSERT INTO type_incident (nom, categorie)
SELECT 'building_fire', 'fire'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'building_fire');

INSERT INTO type_incident (nom, categorie)
SELECT 'malaise', 'medical'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'malaise');

INSERT INTO type_incident (nom, categorie)
SELECT 'medical_emergency', 'medical'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'medical_emergency');

INSERT INTO type_incident (nom, categorie)
SELECT 'car_accident', 'accident'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'car_accident');

INSERT INTO type_incident (nom, categorie)
SELECT 'rescue', 'rescue'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'rescue');

INSERT INTO type_incident (nom, categorie)
SELECT 'hazmat', 'hazmat'
WHERE NOT EXISTS (SELECT 1 FROM type_incident WHERE nom = 'hazmat');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Lyon Cordeliers', 45.7640, 4.8357, 15
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Lyon Cordeliers');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Part-Dieu', 45.7597, 4.8567, 12
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Part-Dieu');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Vaise', 45.7801, 4.8041, 10
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Vaise');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Gerland', 45.7267, 4.8280, 10
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Gerland');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Duchère', 45.7867, 4.8063, 8
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Duchère');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Villeurbanne', 45.7670, 4.8827, 12
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Villeurbanne');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Vénissieux', 45.6950, 4.8890, 10
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Vénissieux');

INSERT INTO caserne (name, latitude, longitude, capacite_parking)
SELECT 'Caserne Caluire', 45.7945, 4.8390, 8
WHERE NOT EXISTS (SELECT 1 FROM caserne WHERE name = 'Caserne Caluire');

-- Idempotent seed for vehicules (runs on each API start)
-- Uses WHERE NOT EXISTS to avoid duplicates

-- Caserne Lyon Cordeliers (ID: 1)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 1, 'FPT-001-69', 'FOURGON-POMPE-TONNE-01', 'CASERNE', true, 45.7640, 4.8357, 3000, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-001-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 1, 'EPA-001-69', 'ECHELLE-PIVOTANTE-AUTO-01', 'CASERNE', true, 45.7640, 4.8357, 500, false, 30, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'EPA-001-69');

-- Caserne Part-Dieu (ID: 2)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 2, 'FPT-002-69', 'FOURGON-POMPE-TONNE-02', 'CASERNE', true, 45.7597, 4.8567, 2500, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-002-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 2, 'VSAV-001-69', 'VSAV-01', 'CASERNE', true, 45.7597, 4.8567, 0, true, null, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-001-69');

-- Caserne Vaise (ID: 3)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 3, 'FPT-003-69', 'FOURGON-POMPE-TONNE-03', 'CASERNE', true, 45.7801, 4.8041, 3000, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-003-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 3, 'CCF-001-69', 'CAMION-CITERNE-FEUX-01', 'CASERNE', true, 45.7801, 4.8041, 8000, false, null, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'CCF-001-69');

-- Caserne Gerland (ID: 4)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 4, 'FPT-004-69', 'FOURGON-POMPE-TONNE-04', 'CASERNE', true, 45.7267, 4.8280, 2800, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-004-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 4, 'VSAV-002-69', 'VSAV-02', 'CASERNE', true, 45.7267, 4.8280, 0, true, null, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-002-69');

-- Caserne Duchère (ID: 5)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 5, 'FPT-005-69', 'FOURGON-POMPE-TONNE-05', 'CASERNE', true, 45.7867, 4.8063, 3200, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-005-69');

-- Caserne Villeurbanne (ID: 6)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 6, 'FPT-006-69', 'FOURGON-POMPE-TONNE-06', 'CASERNE', true, 45.7670, 4.8827, 2700, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-006-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 6, 'EPA-002-69', 'ECHELLE-PIVOTANTE-AUTO-02', 'CASERNE', true, 45.7670, 4.8827, 800, false, 35, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'EPA-002-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 6, 'VSAV-003-69', 'VSAV-03', 'CASERNE', true, 45.7670, 4.8827, 0, true, null, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-003-69');

-- Caserne Vénissieux (ID: 7)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 7, 'FPT-007-69', 'FOURGON-POMPE-TONNE-07', 'CASERNE', true, 45.6950, 4.8890, 3100, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-007-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 7, 'CCF-002-69', 'CAMION-CITERNE-FEUX-02', 'CASERNE', true, 45.6950, 4.8890, 12000, false, null, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'CCF-002-69');

-- Caserne Caluire (ID: 8)
INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 8, 'FPT-008-69', 'FOURGON-POMPE-TONNE-08', 'CASERNE', true, 45.7945, 4.8390, 2900, false, null, 6
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'FPT-008-69');

INSERT INTO vehicule (caserne_id, immatriculation, nom_radio, status, availability, latitude, longitude, capacite_eau, est_medicalise, portee_echelle, places_assis)
SELECT 8, 'VSAV-004-69', 'VSAV-04', 'CASERNE', true, 45.7945, 4.8390, 0, true, null, 4
WHERE NOT EXISTS (SELECT 1 FROM vehicule WHERE immatriculation = 'VSAV-004-69');

-- ============================================================================
-- Notification Types
-- ============================================================================
INSERT INTO notification_type (code, label, description, severity)
SELECT 'INCIDENT_NEW', 'Nouvel Incident', 'Un nouvel incident a été signalé', 'warning'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'INCIDENT_NEW');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'INCIDENT_ASSIGNED', 'Affectation Incident', 'Vous avez été affecté à un incident', 'info'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'INCIDENT_ASSIGNED');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'INCIDENT_RESOLVED', 'Incident Résolu', 'Un incident a été résolu', 'success'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'INCIDENT_RESOLVED');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'INCIDENT_URGENT', 'Incident Urgent', 'Un incident urgent nécessite une attention immédiate', 'error'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'INCIDENT_URGENT');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'VEHICLE_ASSIGNED', 'Véhicule Affecté', 'Vous avez été affecté à un véhicule', 'info'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'VEHICLE_ASSIGNED');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'VEHICLE_MAINTENANCE', 'Maintenance Véhicule', 'Un véhicule nécessite une maintenance', 'warning'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'VEHICLE_MAINTENANCE');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'SHIFT_REMINDER', 'Rappel de Garde', 'Rappel concernant votre garde', 'info'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'SHIFT_REMINDER');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'SYSTEM_INFO', 'Information Système', 'Information du système', 'info'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'SYSTEM_INFO');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'SYSTEM_WARNING', 'Alerte Système', 'Alerte du système', 'warning'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'SYSTEM_WARNING');

INSERT INTO notification_type (code, label, description, severity)
SELECT 'ADMIN_MESSAGE', 'Message Admin', 'Message de l''administration', 'info'
WHERE NOT EXISTS (SELECT 1 FROM notification_type WHERE code = 'ADMIN_MESSAGE');