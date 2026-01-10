#!/bin/bash
echo "🚀 Installation rapide de Maven..."
echo

# Vérifier si Maven est déjà installé
if command -v mvn &> /dev/null; then
    echo "✅ Maven est déjà installé!"
    mvn --version
    echo
    echo "🎉 Vous pouvez utiliser: ./run-maven.sh"
    exit 0
fi

echo "📋 Maven n'est pas installé."
echo

# Détecter et proposer l'installation automatique
if [ -f /etc/debian_version ]; then
    echo "📦 Système Debian/Ubuntu détecté"
    read -p "Voulez-vous installer Maven maintenant? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        sudo apt update && sudo apt install -y maven
        if [ $? -eq 0 ]; then
            echo "✅ Maven installé avec succès!"
            mvn --version
        fi
    fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "📦 macOS détecté"
    if command -v brew &> /dev/null; then
        read -p "Voulez-vous installer Maven avec Homebrew? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            brew install maven
            if [ $? -eq 0 ]; then
                echo "✅ Maven installé avec succès!"
                mvn --version
            fi
        fi
    else
        echo "   Installez d'abord Homebrew: https://brew.sh"
        echo "   Puis: brew install maven"
    fi
else
    echo "📋 Instructions d'installation Maven:"
    echo
    echo "   1. Téléchargez depuis: https://maven.apache.org/download.cgi"
    echo "   2. Extrayez et configurez le PATH"
fi

echo
echo "💡 Alternative: Utilisez ./run.sh (fonctionne sans Maven)"
