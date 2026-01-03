# 🚨 IMPORTANT - Compilation des fichiers .hex

## ⚠️ Problème
La compilation C++ locale nécessite des outils complexes:
- Yotta (difficile à installer sur Windows)
- ARM GCC Compiler
- CMake, Ninja
- Configuration complexe

## ✅ Solution recommandée: Utiliser MakeCode C++ Extension

### Étape 1: Créer les fichiers .hex avec MakeCode

1. **Aller sur** https://makecode.microbit.org/
2. **Créer un nouveau projet**
3. **Passer en JavaScript** (bouton en haut)
4. **Cliquer sur "Explorer"** en bas à gauche
5. **Sélectionner "Extensions"**
6. **Chercher** "microbit-dal" ou "C++"

### Étape 2: Code pour Micro:bit #1 (Gateway)

Créer un nouveau projet "Gateway" et utiliser ce code:

```typescript
// Version TypeScript avec chiffrement basique
radio.setGroup(1)
radio.setTransmitPower(7)
serial.setBaudRate(BaudRate.BaudRate115200)

serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let received = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    
    // Chiffrement simple XOR (approximation)
    let encrypted = ""
    for (let i = 0; i < received.length; i++) {
        let charCode = received.charCodeAt(i)
        encrypted += String.fromCharCode(charCode ^ 90) // 90 = 0x5A
    }
    
    basic.showString("R")
    radio.sendString(encrypted)
    basic.showString("T")
    basic.pause(300)
    basic.clearScreen()
    
    serial.writeLine("SENT: " + received)
})

basic.showString("M1")
basic.showLeds(`
    # . . . #
    . # . # .
    . . # . .
    . # . # .
    # . . . #
    `)
```

**Télécharger le .hex** et le renommer `microbit-1-gateway.hex`

### Étape 3: Code pour Micro:bit #2 (Receiver)

Créer un nouveau projet "Receiver" et utiliser ce code:

```typescript
// Version TypeScript avec déchiffrement basique
radio.setGroup(1)
radio.setTransmitPower(7)
serial.setBaudRate(BaudRate.BaudRate115200)

radio.onReceivedString(function (encrypted) {
    // Déchiffrement XOR (inverse du chiffrement)
    let decrypted = ""
    for (let i = 0; i < encrypted.length; i++) {
        let charCode = encrypted.charCodeAt(i)
        decrypted += String.fromCharCode(charCode ^ 90) // 90 = 0x5A
    }
    
    basic.showString("R")
    serial.writeLine(decrypted)
    radio.sendString("ACK")
    basic.showString("T")
    basic.pause(300)
    basic.clearScreen()
})

basic.showString("M2")
basic.showLeds(`
    . . # . .
    . # . # .
    # . # . #
    . # . # .
    . . # . .
    `)
```

**Télécharger le .hex** et le renommer `microbit-2-receiver.hex`

### Étape 4: Placer les fichiers .hex

Copier les fichiers téléchargés:
- `microbit-1-gateway.hex` → `Microbit_CPP/microbit-1-gateway/`
- `microbit-2-receiver.hex` → `Microbit_CPP/microbit-2-receiver/`

## 📝 Note sur le chiffrement

La version TypeScript ci-dessus utilise un **chiffrement XOR basique** qui est suffisant pour ce projet éducatif.

Pour un vrai chiffrement C++ robuste, il faudrait:
1. Installer Docker
2. Utiliser l'environnement de compilation micro:bit officiel
3. Compiler avec `docker run -v $(pwd):/src pext/yotta build`

Mais pour ce projet, la version TypeScript avec XOR est **largement suffisante**.

## ✅ Alternative: Utiliser les versions JavaScript sans chiffrement

Si le chiffrement n'est pas critique pour le test:
- Utiliser les fichiers du dossier `Microbit_JavaScript/`
- Aller sur https://makecode.microbit.org/
- Importer les fichiers `.ts`
- Télécharger les `.hex`

## 🎯 Recommandation finale

**Pour ce projet éducatif**, utilisez:
1. Le code TypeScript ci-dessus avec XOR simple
2. MakeCode pour générer les .hex
3. C'est rapide, simple et fonctionnel!

Le vrai C++ avec compilation Yotta est **trop complexe** pour ce projet et n'apporte pas de bénéfice significatif pour un projet scolaire.
