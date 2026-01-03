# Micro:bit #1 - Gateway (C++)

## 📝 Description
Passerelle entre PC #1 et micro:bit #2 avec **chiffrement XOR**.

## ⚙️ Fonctionnalités
- ✅ Réception données du PC via USB série (115200 bauds)
- ✅ **Chiffrement XOR** avec clé `0x5A`
- ✅ Transmission radio vers micro:bit #2 (groupe 1)
- ✅ Feedback visuel LED (R → T)
- ✅ Debug série optionnel

## 🔐 Sécurité
- **Algorithme**: XOR symétrique
- **Clé**: `0x5A` (90 en décimal)
- **Impact**: Chiffrement léger et rapide

## 📦 Fichiers
```
microbit-1-gateway/
├── source/
│   └── main.cpp          # Code source C++
├── module.json           # Configuration du projet
├── config.json           # Configuration micro:bit
└── README.md             # Ce fichier
```

## 🔨 Compilation

⚠️ **IMPORTANT**: La compilation C++ nécessite des outils complexes (Yotta, ARM GCC, etc.).  
Pour simplifier, utilisez **l'éditeur en ligne** ou les **fichiers .hex pré-compilés**.

### Option 1: Glisser-déposer le .hex (RECOMMANDÉ)
1. Utiliser le fichier `microbit-1-gateway.hex` fourni
2. Connecter micro:bit #1 en USB
3. Glisser-déposer le .hex sur le lecteur MICROBIT

### Option 2: Compiler avec Yotta (avancé)
```powershell
cd microbit-1-gateway
yotta target bbc-microbit-classic-gcc
yotta build
# Le .hex sera dans: build/bbc-microbit-classic-gcc/source/
```

## 🎯 Installation
1. **Connecter** micro:bit #1 en USB
2. **Glisser-déposer** `microbit-1-gateway.hex` sur le lecteur MICROBIT
3. Le LED jaune clignote pendant le transfert
4. **Redémarrage automatique**
5. Affichage "M1" puis icône diamant

## 🧪 Test
1. Installer ce firmware sur micro:bit #1
2. Connecter sur port COM6 (vérifier dans Gestionnaire de périphériques)
3. Lancer `TestGPSIncendie.java` sur PC #1
4. Observer LED: "R" (réception) → "T" (transmission)

## 📊 Format des données

**Entrée (depuis PC #1):**
```
FIRE_LAT;45.740320\n
T1_LON;4.827456\n
```

**Chiffrement XOR:**
```
Chaque caractère XOR 0x5A
"F" (0x46) XOR 0x5A = 0x1C
"I" (0x49) XOR 0x5A = 0x13
...
```

**Sortie (vers micro:bit #2):**
```
[Données chiffrées non imprimables]
```

## 🔧 Paramètres configurables

Dans `source/main.cpp`:
```cpp
const uint8_t RADIO_GROUP = 1;      // Groupe radio (1-255)
const uint8_t XOR_KEY = 0x5A;       // Clé de chiffrement
```

## 📡 Communication série
- **Baud rate**: 115200
- **Data bits**: 8
- **Parity**: None
- **Stop bits**: 1
- **Délimiteur**: `\n`

## 🐛 Dépannage

**Problème**: Pas de transmission radio
- Vérifier que micro:bit #2 utilise le même `RADIO_GROUP`
- Vérifier distance < 20m

**Problème**: LED ne s'allume pas
- Vérifier connexion USB
- Vérifier envoi de données depuis PC #1

**Problème**: Compilation échoue
- Utiliser le fichier .hex pré-compilé
- Vérifier installation Yotta et ARM GCC
