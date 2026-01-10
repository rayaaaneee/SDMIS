#!/bin/bash
echo "========================================"
echo "  SDMIS Simulator with Keycloak Auth"
echo "========================================"
echo

# Set Keycloak configuration
export KEYCLOAK_BASE_URL="http://localhost:8080/auth"
export KEYCLOAK_REALM="sdmis-realm"
export KEYCLOAK_CLIENT_ID="sdmis-simulator"
export KEYCLOAK_CLIENT_SECRET="Qm153qv1Hh73qNlAULedlQS6pdFCGxWJ"

echo "Starting simulator with authentication..."
echo "Using client: $KEYCLOAK_CLIENT_ID"
echo

# Créer les dossiers de sortie et libs
mkdir -p build
mkdir -p libs

# Télécharger les dépendances si nécessaires
if [ ! -f "libs/amqp-client-5.20.0.jar" ]; then
    echo "Téléchargement de RabbitMQ client..."
    curl -sL "https://repo1.maven.org/maven2/com/rabbitmq/amqp-client/5.20.0/amqp-client-5.20.0.jar" -o "libs/amqp-client-5.20.0.jar"
fi
if [ ! -f "libs/gson-2.10.1.jar" ]; then
    echo "Téléchargement de Gson..."
    curl -sL "https://repo1.maven.org/maven2/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar" -o "libs/gson-2.10.1.jar"
fi
if [ ! -f "libs/slf4j-api-1.7.36.jar" ]; then
    echo "Téléchargement de SLF4J API..."
    curl -sL "https://repo1.maven.org/maven2/org/slf4j/slf4j-api/1.7.36/slf4j-api-1.7.36.jar" -o "libs/slf4j-api-1.7.36.jar"
fi
if [ ! -f "libs/slf4j-simple-1.7.36.jar" ]; then
    echo "Téléchargement de SLF4J Simple..."
    curl -sL "https://repo1.maven.org/maven2/org/slf4j/slf4j-simple/1.7.36/slf4j-simple-1.7.36.jar" -o "libs/slf4j-simple-1.7.36.jar"
fi

CLASSPATH="libs/amqp-client-5.20.0.jar:libs/gson-2.10.1.jar:libs/slf4j-api-1.7.36.jar:libs/slf4j-simple-1.7.36.jar:libs/josm-tested.jar:libs/jSerialComm-2.11.0.jar"

# Vérifier si Java est installé
if ! command -v javac &> /dev/null; then
    echo "ERREUR: Java n'est pas installé!"
    echo "Veuillez installer Java (JDK 17+)"
    exit 1
fi

echo "Utilisation du Java système"
java -version

# Compilation
echo "Compilation..."
javac -encoding UTF-8 -cp "$CLASSPATH" -d build \
    src/fr/cpe/sdmis/sim/*.java \
    src/fr/cpe/sdmis/sim/gui/*.java \
    src/fr/cpe/sdmis/sim/model/*.java \
    src/fr/cpe/sdmis/sim/api/*.java \
    src/fr/cpe/sdmis/sim/auth/*.java \
    src/fr/cpe/sdmis/sim/rabbitmq/*.java \
    src/fr/cpe/sdmis/sim/utils/*.java \
    src-maven/fr/cpe/sdmis/sim/gui/*.java

if [ $? -ne 0 ]; then
    echo "Erreur de compilation!"
    exit 1
fi

echo "Compilation réussie!"
echo
echo "🔐 Keycloak Config:"
echo "   Base URL: $KEYCLOAK_BASE_URL"
echo "   Realm: $KEYCLOAK_REALM"
echo "   Client: $KEYCLOAK_CLIENT_ID"
echo "   Grant: client_credentials"
echo
echo "Lancement du simulateur avec authentification..."

# Lancement avec classpath incluant les libs
java -cp "build:$CLASSPATH" fr.cpe.sdmis.sim.App
