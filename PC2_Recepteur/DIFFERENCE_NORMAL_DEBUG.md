# 📋 DIFFÉRENCES : micro:bit #1 Normal vs DEBUG

## 🔍 Vue d'ensemble

Il existe **2 versions** du code pour le micro:bit #1 (passerelle) :

1. **`microbit-1-passerelle.ts`** - Version **normale**
2. **`microbit-1-passerelle-DEBUG.ts`** - Version **debug**

---

## ⚡ Tableau comparatif

| Caractéristique | Normal | DEBUG |
|----------------|--------|-------|
| **Durée d'affichage** | 500ms | 1000ms (2× plus long) |
| **Visibilité des valeurs** | Moyenne | Excellente |
| **Vitesse de traitement** | Rapide | Légèrement ralenti |
| **Usage recommandé** | Production/quotidien | Démarrage/tests/débogage |
| **Délai entre messages** | Court | Plus long |

---

## 📝 Différences dans le code

### 🟢 Version NORMALE (`microbit-1-passerelle.ts`)

```typescript
// Réception depuis le PC (série USB)
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let receivedData = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    
    // Affichage de la valeur
    if (receivedData.includes(";")) {
        let parts = receivedData.split(";")
        let value = parseFloat(parts[1])
        if (!isNaN(value)) {
            basic.showNumber(Math.round(value))
        } else {
            basic.showString(parts[1])
        }
    } else {
        let numValue = parseFloat(receivedData)
        if (!isNaN(numValue)) {
            basic.showNumber(Math.round(numValue))
        } else {
            basic.showString(receivedData)
        }
    }
    
    radio.sendString(receivedData)
    
    // Pause COURTE de 500ms
    basic.pause(500)  ⬅️ DIFFÉRENCE ICI
    basic.clearScreen()
})
```

### 🔵 Version DEBUG (`microbit-1-passerelle-DEBUG.ts`)

```typescript
// Réception depuis le PC (série USB)
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let receivedData = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    
    // [... même code de parsing ...]
    
    radio.sendString(receivedData)
    
    // Pause LONGUE de 1000ms (1 seconde)
    basic.pause(1000)  ⬅️ DIFFÉRENCE ICI
    basic.clearScreen()
})
```

**La SEULE différence** : `basic.pause(500)` → `basic.pause(1000)`

---

## 🎯 Quand utiliser quelle version ?

### ✅ Utiliser la version **NORMALE** quand :

- Le système fonctionne bien
- Tu veux un flux rapide de données
- Tu connais le fonctionnement
- En production / utilisation quotidienne
- Avec des délais d'envoi courts (< 1 seconde)

**Exemple** : Système opérationnel qui tourne H24

---

### 🔧 Utiliser la version **DEBUG** quand :

- **Premier démarrage** du système
- Tu veux **vérifier** que les bonnes valeurs sont reçues
- Tu fais des **tests**
- Tu veux **voir clairement** chaque valeur sur le micro:bit
- Tu débogues un problème
- Tu fais une **démonstration** (plus visuel)

**Exemple** : Configuration initiale, tests de validation

---

## 🧪 Impact pratique

### Avec version NORMALE (pause 500ms)

```
PC envoie : 42
micro:bit affiche : 42 pendant 0.5s
Écran vide : très bref
PC envoie : 43
micro:bit affiche : 43 pendant 0.5s
...
```

**Résultat** : Flux rapide, valeurs défilent vite

---

### Avec version DEBUG (pause 1000ms)

```
PC envoie : 42
micro:bit affiche : 42 pendant 1s    ⬅️ Tu as le temps de bien voir
Écran vide : bref
PC envoie : 43
micro:bit affiche : 43 pendant 1s    ⬅️ Plus facile à lire
...
```

**Résultat** : Flux plus lent, valeurs bien visibles

---

## 💡 Recommandations

### 🥇 Scénario idéal

1. **Phase de test** :
   - Utiliser **DEBUG**
   - Délai d'envoi Java : 2000ms
   - Tu vois parfaitement chaque valeur

2. **Phase de production** :
   - Passer à la version **NORMALE**
   - Réduire le délai d'envoi Java si besoin (ex : 500ms)
   - Flux plus rapide

---

## 🔄 Comment basculer entre les versions ?

### Méthode : Reflasher le micro:bit

1. Ouvrir https://makecode.microbit.org/
2. Créer un nouveau projet
3. Passer en JavaScript
4. Copier le contenu de :
   - `microbit-1-passerelle.ts` (normal)
   - OU `microbit-1-passerelle-DEBUG.ts` (debug)
5. Télécharger le `.hex`
6. Copier sur le micro:bit

**C'est instantané !** ⚡

---

## 📊 Performances

### Version NORMALE
- **Débit** : ~2 messages/seconde (avec délai envoi 500ms)
- **Latence** : Minimale
- **Visibilité** : Moyenne

### Version DEBUG
- **Débit** : ~1 message/seconde (avec délai envoi 1000ms)
- **Latence** : +500ms par message
- **Visibilité** : Excellente

---

## 🎓 En résumé

| Situation | Version recommandée |
|-----------|---------------------|
| 🆕 Première utilisation | **DEBUG** |
| 🧪 Tests et validation | **DEBUG** |
| 🐛 Débogage | **DEBUG** |
| 👥 Démonstration | **DEBUG** |
| 🚀 Production | **NORMALE** |
| ⚡ Performance max | **NORMALE** |
| 🔁 Utilisation quotidienne | **NORMALE** |

---

## ✅ Conseil final

**Commence avec DEBUG**, valide que tout fonctionne bien, puis **passe en NORMAL** si tu veux plus de vitesse.

Tu peux toujours revenir en DEBUG si tu as besoin de vérifier quelque chose ! 🔄
