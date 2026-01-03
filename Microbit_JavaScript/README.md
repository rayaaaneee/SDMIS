# Micro:bit - Versions JavaScript/TypeScript

## 📝 Description
Codes TypeScript pour micro:bit (sans chiffrement) - version MakeCode.

## 📦 Fichiers disponibles

### Micro:bit #1 - Passerelle
- **`microbit-1-passerelle.ts`** - Version normale (pause 500ms)
- **`microbit-1-passerelle-DEBUG.ts`** - Version debug (pause 1000ms)

### Micro:bit #2 - Récepteur
- **`microbit-2-recepteur.ts`** - Version radio uniquement (pas de série)
- **`microbit-2-recepteur-avec-serie.ts`** - Version avec sortie série vers PC #2

## ⚠️ Limitations JavaScript
- **Pas de chiffrement** (trop lourd pour micro:bit en JavaScript)
- Performances limitées
- Utiliser les **versions C++** pour le chiffrement

## 🔨 Utilisation

### Méthode 1: MakeCode (en ligne)
1. Aller sur https://makecode.microbit.org/
2. Créer un nouveau projet
3. Cliquer sur "JavaScript"
4. Copier-coller le contenu d'un fichier `.ts`
5. Télécharger le `.hex`
6. Glisser-déposer sur le micro:bit

### Méthode 2: Extension VS Code
1. Installer l'extension "MakeCode for micro:bit"
2. Ouvrir le fichier `.ts`
3. Compiler
4. Télécharger le `.hex`

## 📊 Comparaison TypeScript vs C++

| Caractéristique | TypeScript | C++ |
|----------------|------------|-----|
| **Facilité** | ⭐⭐⭐⭐⭐ Très facile | ⭐⭐ Complexe |
| **Performances** | ⭐⭐ Limitées | ⭐⭐⭐⭐⭐ Excellentes |
| **Chiffrement** | ❌ Trop lourd | ✅ Efficace |
| **Compilation** | ⭐⭐⭐⭐⭐ En ligne | ⭐⭐ Nécessite Yotta |
| **Mémoire** | ⭐⭐⭐ Limitée | ⭐⭐⭐⭐⭐ Optimisée |

## 🎯 Recommandation
**Pour ce projet** (avec chiffrement), utilisez les **versions C++** dans le dossier `Microbit_CPP/`.

Les versions JavaScript sont fournies à titre de **référence** et pour les **tests simples sans chiffrement**.

## 🔧 Configuration

Tous les fichiers utilisent:
- **Groupe radio**: 1
- **Baud rate**: 115200
- **Délimiteur**: `\n`

## 📄 Détails des fichiers

### microbit-1-passerelle.ts
```typescript
// Reçoit données série USB
// Transmet via radio
// Affiche valeur reçue pendant 500ms
```

### microbit-1-passerelle-DEBUG.ts
```typescript
// Identique à passerelle.ts
// Mais pause d'affichage 1000ms (plus long)
```

### microbit-2-recepteur.ts
```typescript
// Reçoit données radio
// Affiche sur LED
// Envoie ACK
// PAS de sortie série
```

### microbit-2-recepteur-avec-serie.ts
```typescript
// Reçoit données radio
// Affiche sur LED
// Envoie ACK
// Transmet vers PC #2 via série
```

## 🐛 Problèmes connus

**TypeScript ne supporte pas bien le chiffrement** car:
- Opérations bitwise lentes
- Mémoire limitée
- Pas d'accès direct aux buffers

➡️ **Solution**: Utiliser C++ (dossier `Microbit_CPP/`)
