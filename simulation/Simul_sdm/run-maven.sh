#!/bin/bash
echo "🗺️ Lancement avec OpenStreetMap (Maven requis)..."

# Vérifier si Maven est installé
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven n'est pas installé ou pas dans le PATH"
    echo "📥 Installez Maven avec: ./install-maven.sh"
    echo
    echo "💡 Alternative: utilisez ./run.sh pour la version simple sans Maven"
    exit 1
fi

echo "📦 Téléchargement des dépendances et compilation..."
mvn clean compile

if [ $? -ne 0 ]; then
    echo "❌ Erreur de compilation Maven!"
    echo
    echo "💡 Alternative: utilisez ./run.sh pour la version simple sans Maven"
    exit 1
fi

echo "🎯 Lancement du simulateur avec carte OpenStreetMap..."
mvn exec:java -Dexec.mainClass="fr.cpe.sdmis.sim.Main" -Dexec.args=""

if [ $? -ne 0 ]; then
    echo "❌ Erreur d'exécution"
    echo
    echo "💡 Alternative: utilisez ./run.sh pour la version simple sans Maven"
fi
