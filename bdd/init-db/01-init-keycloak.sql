-- Script d'initialisation PostgreSQL pour SDMIS
-- Crée les utilisateurs et bases de données nécessaires

-- Créer l'utilisateur et la base pour Keycloak
CREATE USER keycloak_user WITH PASSWORD 'keycloak_pass';
CREATE DATABASE keycloak_db OWNER keycloak_user;
GRANT ALL PRIVILEGES ON DATABASE keycloak_db TO keycloak_user;

-- Se connecter à la base keycloak pour donner les permissions sur le schéma
\c keycloak_db

-- Donner tous les privilèges sur le schéma public
GRANT ALL ON SCHEMA public TO keycloak_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO keycloak_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO keycloak_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO keycloak_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO keycloak_user;

-- Retourner à la base principale
\c sdmis_db

-- Message de confirmation
SELECT 'Utilisateur keycloak_user et base keycloak_db créés avec succès!' as message;
