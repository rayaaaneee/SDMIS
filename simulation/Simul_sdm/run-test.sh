#!/bin/bash
echo "========================================================"
echo "  SIMULATEUR SDMIS - TEST"
echo "========================================================"

# Configuration Keycloak
export KEYCLOAK_BASE_URL="http://localhost:8080"
export KEYCLOAK_REALM="sdmis-realm"
export KEYCLOAK_CLIENT_ID="sdmis-simulator"
export KEYCLOAK_CLIENT_SECRET="Qm153qv1Hh73qNlAULedlQS6pdFCGxWJ"
export INCIDENT_API_URL="http://localhost:8080/api"

# Vérifier si Maven est installé
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven n'est pas installé ou pas dans le PATH"
    echo "📥 Installez Maven avec: ./install-maven.sh"
    echo
    echo "💡 Alternative: utilisez ./run.sh pour la version simple"
    exit 1
fi

echo "Utilisation de Java :"
java -version
echo

echo "[ETAPE 1/2] Nettoyage et Compilation..."
mvn clean compile

if [ $? -ne 0 ]; then
    echo
    echo "[ERREUR] La compilation a échoué !"
    exit 1
fi

echo
echo "[ETAPE 2/2] Lancement de l'application..."
echo

mvn exec:java -Dexec.mainClass="fr.cpe.sdmis.sim.App"
