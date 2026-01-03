# Compilation et Installation - micro:bit C++

## 📋 Prérequis

### 1. Installer les outils de développement

**Option A: Utiliser Yotta (méthode officielle)**
```powershell
# Installer Python 3.x
# Télécharger depuis https://www.python.org/downloads/

# Installer CMake
# Télécharger depuis https://cmake.org/download/

# Installer Ninja
# Télécharger depuis https://github.com/ninja-build/ninja/releases

# Installer ARM GCC Compiler
# Télécharger depuis https://developer.arm.com/tools-and-software/open-source-software/developer-tools/gnu-toolchain/gnu-rm

# Installer Yotta
pip install yotta
```

**Option B: Utiliser Mbed CLI (plus simple)**
```powershell
pip install mbed-cli
```

**Option C: Utiliser l'éditeur en ligne MakeCode avec extension C++**
- Plus simple pour débuter
- Aller sur https://makecode.microbit.org/
- Cliquer sur "Extensions" → "Ajouter une extension"
- Chercher "microbit-dal" pour accès C++

---

## 🔨 Compilation avec Yotta

### Structure du projet
```
microbit-cpp/
├── source/
│   ├── microbit-1-gateway.cpp
│   └── microbit-2-receiver.cpp
├── module.json
└── config.json
```

### Fichier `module.json`
```json
{
  "name": "microbit-gps-project",
  "version": "1.0.0",
  "description": "GPS tracking with encryption",
  "license": "MIT",
  "dependencies": {
    "microbit": "lancaster-university/microbit#v2.1.1"
  },
  "targetDependencies": {
    "mbed-gcc": "yt/#dd5719e"
  }
}
```

### Fichier `config.json`
```json
{
  "microbit-dal": {
    "bluetooth": {
      "enabled": 0
    }
  }
}
```

### Commandes de compilation

**Pour micro:bit #1 (Gateway):**
```powershell
# Créer le projet
mkdir microbit-1-gateway
cd microbit-1-gateway
yotta init

# Copier microbit-1-gateway.cpp dans source/
# Renommer en main.cpp

# Définir la cible
yotta target bbc-microbit-classic-gcc

# Compiler
yotta build

# Le fichier .hex sera dans: build/bbc-microbit-classic-gcc/source/
```

**Pour micro:bit #2 (Receiver):**
```powershell
# Même processus avec microbit-2-receiver.cpp
mkdir microbit-2-receiver
cd microbit-2-receiver
yotta init
# Copier microbit-2-receiver.cpp → source/main.cpp
yotta target bbc-microbit-classic-gcc
yotta build
```

---

## 📥 Installation sur les micro:bits

### Méthode 1: Glisser-déposer
1. Connecter le micro:bit en USB
2. Il apparaît comme un lecteur USB "MICROBIT"
3. Glisser le fichier `.hex` sur le lecteur
4. Le LED jaune clignote pendant le transfert
5. Le micro:bit redémarre automatiquement

### Méthode 2: Ligne de commande (Windows)
```powershell
# Trouver la lettre du lecteur micro:bit (ex: E:)
Get-Volume | Where-Object {$_.FileSystemLabel -eq "MICROBIT"}

# Copier le fichier .hex
Copy-Item "build/bbc-microbit-classic-gcc/source/microbit-gps-project-combined.hex" E:\
```

---

## 🔍 Débogage série

### Moniteur série avec PowerShell
```powershell
# Trouver le port COM
[System.IO.Ports.SerialPort]::getportnames()

# Lire les données (mode interactif)
$port = new-Object System.IO.Ports.SerialPort COM6,115200,None,8,one
$port.Open()
$port.ReadLine()
```

### Utiliser PuTTY
1. Télécharger PuTTY: https://www.putty.org/
2. Configurer:
   - Connection type: Serial
   - Serial line: COM6
   - Speed: 115200
3. Cliquer "Open"

---

## ⚙️ Caractéristiques du chiffrement

### Algorithme XOR
- **Clé**: `0x5A` (90 en décimal)
- **Sécurité**: Basique - convient pour démonstration
- **Avantages**: Rapide, léger, symétrique (même clé pour chiffrer/déchiffrer)
- **Inconvénients**: Vulnérable si la clé est découverte

### Exemple de chiffrement
```
Message original: "LAT;45.740320"
En hexadécimal:   4C 41 54 3B 34 35 2E 37 34 30 33 32 30
XOR avec 0x5A:    16 1B 0E 61 6E 6F 74 6D 6E 6A 69 68 6A
Message chiffré:  [caractères non imprimables]
```

### Pour améliorer la sécurité
Remplacer la fonction `chiffrerXOR` par:

**AES (plus sûr mais plus lourd):**
```cpp
#include "aes.h"
// Utiliser une bibliothèque AES externe
```

**XOR avec clé tournante:**
```cpp
ManagedString chiffrerXORRotate(ManagedString data, uint32_t seed) {
    int len = data.length();
    char* encrypted = new char[len + 1];
    uint8_t key = seed & 0xFF;
    
    for (int i = 0; i < len; i++) {
        encrypted[i] = data.charAt(i) ^ key;
        key = (key * 7 + 13) % 256; // Clé rotative
    }
    encrypted[len] = '\0';
    return ManagedString(encrypted);
}
```

---

## 🎯 Test complet

1. **Flasher micro:bit #1** avec `microbit-1-gateway.hex`
2. **Flasher micro:bit #2** avec `microbit-2-receiver.hex`
3. **Connecter M1** sur PC #1 (COM6)
4. **Connecter M2** sur PC #2 (COM4)
5. **Lancer sur PC #1:**
   ```powershell
   mvn exec:java "-Dexec.mainClass=com.microbit.TestGPSIncendie"
   ```
6. **Lancer sur PC #2:**
   ```powershell
   mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
   ```

Vous devriez voir:
- PC #1: Envoi des positions GPS
- M1: LED "R" (réception) puis "T" (transmission)
- M2: LED "R" (réception radio) puis "T" (transmission série)
- PC #2: Réception des positions GPS déchiffrées
