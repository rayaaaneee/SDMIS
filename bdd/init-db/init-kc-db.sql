CREATE USER keycloak_user WITH PASSWORD 'keycloak_pass';

CREATE DATABASE keycloak_db
    WITH OWNER keycloak_user
    ENCODING 'UTF8'
    TEMPLATE template1;

GRANT ALL PRIVILEGES ON DATABASE keycloak_db TO keycloak_user;
