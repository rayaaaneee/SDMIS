#!/bin/bash
echo "Test rapide du simulateur..."

# Créer le dossier build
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
if [ ! -f "libs/jSerialComm-2.11.0.jar" ]; then
    echo "Téléchargement de jSerialComm..."
    curl -sL "https://repo1.maven.org/maven2/com/fazecast/jSerialComm/2.11.0/jSerialComm-2.11.0.jar" -o "libs/jSerialComm-2.11.0.jar"
fi

CLASSPATH="libs/amqp-client-5.20.0.jar:libs/gson-2.10.1.jar:libs/slf4j-api-1.7.36.jar:libs/slf4j-simple-1.7.36.jar:libs/jSerialComm-2.11.0.jar:libs/josm-tested.jar"

# Vérifier si Java est installé
if ! command -v javac &> /dev/null; then
    echo "ERREUR: Java n'est pas installé!"
    exit 1
fi

# Compiler
echo "Compilation..."
javac -encoding UTF-8 -cp "$CLASSPATH" -d build \
    src/fr/cpe/sdmis/sim/*.java \
    src/fr/cpe/sdmis/sim/gui/*.java \
    src/fr/cpe/sdmis/sim/model/*.java \
    src/fr/cpe/sdmis/sim/api/*.java \
    src/fr/cpe/sdmis/sim/auth/*.java \
    src/fr/cpe/sdmis/sim/utils/*.java \
    src/fr/cpe/sdmis/sim/rabbitmq/*.java

if [ $? -ne 0 ]; then
    echo "Erreur de compilation!"
    exit 1
fi

echo "Compilation réussie!"
echo "Test de l'API..."

# Test rapide de l'API
if ! curl -s http://localhost:8081/api/vehicules > /dev/null 2>&1; then
    echo "Erreur: API non accessible sur http://localhost:8081"
    echo "Vérifiez que docker-compose up -d a été exécuté"
    exit 1
fi

echo "API accessible!"
echo "Lancement du simulateur..."

# Lancer l'application
java -cp "build:$CLASSPATH" fr.cpe.sdmis.sim.App
