# 🐳 COMPILATION C++ MICRO:BIT AVEC DOCKER

## ✅ Fichiers créés

Scripts de compilation automatique :
- **COMPILER_GATEWAY.bat** - Compile micro:bit #1 uniquement
- **COMPILER_RECEIVER.bat** - Compile micro:bit #2 uniquement  
- **COMPILER_TOUT.bat** - Compile les deux en une fois

## 📋 Étapes de compilation

### 1. Démarrer Docker Desktop

**IMPORTANT**: Docker Desktop doit être en cours d'exécution !

- Chercher "Docker Desktop" dans le menu Démarrer
- Le lancer et attendre qu'il soit prêt (icône dans la barre des tâches)
- Vérifier qu'il affiche "Docker Desktop is running"

### 2. Lancer la compilation

**Option A: Compiler les deux micro:bits en une fois**
```
Double-cliquer sur: COMPILER_TOUT.bat
```

**Option B: Compiler individuellement**
```
Double-cliquer sur: COMPILER_GATEWAY.bat
Double-cliquer sur: COMPILER_RECEIVER.bat
```

### 3. Attendre la fin

La compilation prend **5-10 minutes** la première fois (téléchargement de l'image Docker).

Les fois suivantes : **1-2 minutes** seulement.

### 4. Récupérer les fichiers .hex

Les fichiers générés seront ici :
```
Microbit_CPP/
├── microbit-1-gateway/
│   └── microbit-1-gateway.hex  ← À glisser sur micro:bit #1
│
└── microbit-2-receiver/
    └── microbit-2-receiver.hex  ← À glisser sur micro:bit #2
```

## 🔍 Vérification

Si Docker Desktop n'est pas lancé, vous verrez :
```
ERROR: Cannot connect to the Docker daemon
```

**Solution**: Lancer Docker Desktop et réessayer.

## 📝 Processus de compilation

1. **Docker build** - Crée l'environnement de compilation
2. **Yotta target** - Configure pour micro:bit
3. **Yotta build** - Compile le code C++
4. **Docker cp** - Extrait le fichier .hex
5. **Docker rm** - Nettoie le conteneur temporaire

## ✅ Une fois compilé

1. **Connecter micro:bit #1** en USB
2. **Glisser** `microbit-1-gateway.hex` sur le lecteur MICROBIT
3. **Attendre** le transfert (LED jaune)
4. **Répéter** pour micro:bit #2 avec `microbit-2-receiver.hex`

## 🎯 Prêt à tester !

Après installation des firmwares :
- **PC #2** : Double-cliquer `PC2_Java/LANCER_RECEPTEUR.bat`
- **PC #1** : Double-cliquer `PC1_Java/LANCER_GPS_INCENDIE.bat`

Le système complet fonctionne ! 🚀
