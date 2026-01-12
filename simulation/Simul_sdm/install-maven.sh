#!/bin/bash
echo "📦 Installation automatique de Maven..."
echo

MAVEN_VERSION="3.9.6"

# Vérifier si Maven est déjà installé
if command -v mvn &> /dev/null; then
    echo "✅ Maven est déjà installé!"
    mvn --version
    exit 0
fi

echo "🔍 Maven n'est pas installé. Options d'installation:"
echo

# Détecter le système d'exploitation
if [ -f /etc/debian_version ]; then
    echo "📦 Système Debian/Ubuntu détecté"
    echo "   Installation recommandée:"
    echo "   sudo apt update && sudo apt install maven"
    echo
elif [ -f /etc/redhat-release ]; then
    echo "📦 Système RedHat/CentOS/Fedora détecté"
    echo "   Installation recommandée:"
    echo "   sudo dnf install maven"
    echo
elif [ -f /etc/arch-release ]; then
    echo "📦 Système Arch Linux détecté"
    echo "   Installation recommandée:"
    echo "   sudo pacman -S maven"
    echo
elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "📦 macOS détecté"
    echo "   Installation recommandée:"
    echo "   brew install maven"
    echo
fi

echo "📋 Installation manuelle:"
echo "   1. Téléchargez Maven depuis: https://maven.apache.org/download.cgi"
echo "   2. Extrayez l'archive: tar -xzf apache-maven-${MAVEN_VERSION}-bin.tar.gz"
echo "   3. Déplacez vers /opt: sudo mv apache-maven-${MAVEN_VERSION} /opt/"
echo "   4. Ajoutez au PATH dans ~/.bashrc ou ~/.zshrc:"
echo "      export M2_HOME=/opt/apache-maven-${MAVEN_VERSION}"
echo "      export PATH=\$M2_HOME/bin:\$PATH"
echo "   5. Rechargez: source ~/.bashrc"
echo
echo "💡 Alternative: Utilisez ./run.sh (fonctionne sans Maven)"
