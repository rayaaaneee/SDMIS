FROM quay.io/keycloak/keycloak:latest

# Set environment variables
ENV KC_BOOTSTRAP_ADMIN_USERNAME=root
ENV KC_BOOTSTRAP_ADMIN_PASSWORD=root

# Copy realm export
COPY realm-export.json /opt/keycloak/data/import/realm-export.json

# Copy custom theme
COPY themes /opt/keycloak/themes

EXPOSE 8080

# Start keycloak with realm import
CMD ["start-dev", "--import-realm"]
