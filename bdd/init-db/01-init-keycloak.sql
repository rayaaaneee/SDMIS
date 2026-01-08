DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'keycloak_user') THEN
    CREATE ROLE keycloak_user LOGIN PASSWORD 'keycloak_pass';
  END IF;
END $$;


CREATE DATABASE keycloak_db OWNER keycloak_user;

\connect keycloak_db
GRANT USAGE, CREATE ON SCHEMA public TO keycloak_user;
