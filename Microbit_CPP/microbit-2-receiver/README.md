# Micro:bit #2 - Receiver (C++)

## 📝 Description
Récepteur radio avec **déchiffrement XOR** et transmission vers PC #2.

## ⚙️ Fonctionnalités
- ✅ Réception radio depuis micro:bit #1 (groupe 1)
- ✅ **Déchiffrement XOR** avec clé `0x5A`
- ✅ Transmission vers PC #2 via USB série (115200 bauds)
- ✅ Envoi ACK au micro:bit #1
- ✅ Feedback visuel LED (R → T)
- ✅ Compteur de messages (affichage tous les 10)

## 🔐 Sécurité
- **Algorithme**: XOR symétrique
- **Clé**: `0x5A` (90 en décimal) - **DOIT être identique à micro:bit #1**
- **Impact**: Déchiffrement léger et rapide

## 📦 Fichiers
```
microbit-2-receiver/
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
1. Utiliser le fichier `microbit-2-receiver.hex` fourni
2. Connecter micro:bit #2 en USB
3. Glisser-déposer le .hex sur le lecteur MICROBIT

### Option 2: Compiler avec Yotta (avancé)
```powershell
cd microbit-2-receiver
yotta target bbc-microbit-classic-gcc
yotta build
# Le .hex sera dans: build/bbc-microbit-classic-gcc/source/
```

## 🎯 Installation
1. **Connecter** micro:bit #2 en USB
2. **Glisser-déposer** `microbit-2-receiver.hex` sur le lecteur MICROBIT
3. Le LED jaune clignote pendant le transfert
4. **Redémarrage automatique**
5. Affichage "M2" puis icône cible

## 🧪 Test
1. Installer ce firmware sur micro:bit #2
2. Connecter sur port COM4 (vérifier dans Gestionnaire de périphériques)
3. Lancer `Recepteur.java` sur PC #2
4. Observer LED: "R" (réception radio) → "T" (transmission série)

## 📊 Format des données

**Entrée (depuis micro:bit #1 via radio):**
```
[Données chiffrées XOR non imprimables]
```

**Déchiffrement XOR:**
```
Chaque caractère XOR 0x5A
0x1C XOR 0x5A = 0x46 ("F")
0x13 XOR 0x5A = 0x49 ("I")
...
```

**Sortie (vers PC #2):**
```
FIRE_LAT;45.740320\r\n
T1_LON;4.827456\r\n
```

## 🔧 Paramètres configurables

Dans `source/main.cpp`:
```cpp
const uint8_t RADIO_GROUP = 1;      // Groupe radio (1-255)
const uint8_t XOR_KEY = 0x5A;       // Clé de déchiffrement (= M1)
```

## 📡 Communication série
- **Baud rate**: 115200
- **Data bits**: 8
- **Parity**: None
- **Stop bits**: 1
- **Délimiteur**: `\r\n`

## 🐛 Dépannage

**Problème**: Pas de réception radio
- Vérifier que micro:bit #1 utilise le même `RADIO_GROUP`
- Vérifier distance < 20m
- Vérifier que M1 transmet bien

**Problème**: Données corrompues sur PC #2
- Vérifier que `XOR_KEY` est identique à M1
- Vérifier baud rate 115200

**Problème**: LED ne s'allume pas
- Vérifier que M1 envoie des données
- Vérifier groupe radio

**Problème**: Compilation échoue
- Utiliser le fichier .hex pré-compilé
- Vérifier installation Yotta et ARM GCC
