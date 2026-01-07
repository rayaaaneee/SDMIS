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