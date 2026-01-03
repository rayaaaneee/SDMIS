# 🎯 Projet Communication PC ↔ micro:bit

Projet complet de communication bidirectionnelle entre un PC (Java) et deux micro:bits via série USB et radio.

## 📁 Structure du projet

```
Projet_transversale/
├── pom.xml                          # Configuration Maven
├── src/main/java/com/microbit/
│   ├── MicrobitLink.java            # Classe de communication série
│   └── Main.java                    # Application principale
├── microbit-1-passerelle.ts         # Code micro:bit #1 (MakeCode)
├── microbit-2-recepteur.ts          # Code micro:bit #2 (MakeCode)
└── README.md                        # Ce fichier
```

## 🔧 Installation et configuration

### 1. Prérequis
- Java 8 ou supérieur
- Maven
- 2 cartes BBC micro:bit
- Câble USB micro-USB

### 2. Compiler le projet Java
```powershell
mvn clean compile
```

### 3. Flasher les micro:bits
1. Ouvrir [makecode.microbit.org](https://makecode.microbit.org)
2. Créer un nouveau projet
3. Passer en mode JavaScript
4. Copier le contenu de `microbit-1-passerelle.ts` pour le micro:bit #1
5. Télécharger le fichier `.hex` et le copier sur le lecteur MICROBIT
6. Répéter pour `microbit-2-recepteur.ts` avec le micro:bit #2

## 🚀 Utilisation

### Lancer l'application
```powershell
mvn exec:java -Dexec.mainClass="com.microbit.Main"
```

### Ou compiler et exécuter
```powershell
mvn package
java -cp target/microbit-communication-1.0.0.jar com.microbit.Main
```

## 🔍 Architecture

```
PC (Java) ─[USB/Série]→ micro:bit #1 ─[Radio 2.4GHz]→ micro:bit #2
    ↑                        ↕                              ↓
    └───────────[Série USB + Radio]────────────────────────┘
```

- **PC** : génère des données (vitesse, température) et les envoie via série USB
- **micro:bit #1** : passerelle série ↔ radio
- **micro:bit #2** : affiche les données et renvoie des ACK

## 📝 Format des messages

- Format : `TYPE;VALEUR\n`
- Exemples : `SPEED;42\n`, `TEMP;23\n`
- Les messages DOIVENT se terminer par `\n`

## ⚠️ Dépannage

| Problème | Solution |
|----------|----------|
| Port COM occupé | Fermer MakeCode, terminaux série ouverts |
| Aucun port détecté | Vérifier le câble USB, réinstaller les drivers |
| micro:bit #2 n'affiche rien | Vérifier `radio.setGroup(1)` identique sur les deux |
| Pas de réception série | Vérifier que les messages se terminent par `\n` |
| Baudrate incorrect | S'assurer d'utiliser 115200 partout |

## 📚 Technologies utilisées

- **Java** avec Maven et jSerialComm (2.10.4)
- **micro:bit MakeCode** (TypeScript)
- Communication série USB (115200 bauds)
- Communication radio 2.4GHz (groupe 1)
