FROM quay.io/keycloak/keycloak:26.1

COPY realm-export.json /opt/keycloak/data/import/realm-export.json
COPY themes /opt/keycloak/themes

EXPOSE 8080

CMD ["start-dev", "--import-realm"]
