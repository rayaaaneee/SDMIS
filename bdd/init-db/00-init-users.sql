-- Create keycloak user and database
CREATE USER keycloak_user WITH PASSWORD 'keycloak_pass';
CREATE DATABASE keycloak_db OWNER keycloak_user;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE keycloak_db TO keycloak_user;

-- Grant schema privileges
\c keycloak_db
GRANT ALL ON SCHEMA public TO keycloak_user;
GRANT ALL ON ALL TABLES IN SCHEMA public TO keycloak_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO keycloak_user;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO keycloak_user;
