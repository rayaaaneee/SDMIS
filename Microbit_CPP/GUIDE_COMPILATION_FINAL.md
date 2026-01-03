# 📦 COMPILATION MICRO:BIT - GUIDE COMPLET

## ⚠️ Information importante

La **compilation C++ native** pour micro:bit sur Windows est **très complexe** et nécessite:
- Yotta (outil déprécié, difficile à installer)
- ARM GCC Compiler
- Python, CMake, Ninja
- Configuration système avancée

**SOLUTION RECOMMANDÉE**: Utiliser **MakeCode** qui compile le TypeScript en fichiers .hex optimisés.

---

## 🎯 MÉTHODE SIMPLE: MakeCode (RECOMMANDÉE)

### Étape 1: Compiler Micro:bit #1 (Gateway)

1. **Ouvrir** https://makecode.microbit.org/
2. **Nouveau projet** → Nommer "Gateway"
3. **Cliquer sur "JavaScript"** (en haut)
4. **Supprimer** tout le code existant
5. **Copier-coller** le contenu de `microbit-1-gateway-MAKECODE.ts`
6. **Télécharger** (bouton en bas) → Fichier `microbit-Gateway.hex`
7. **Renommer** le fichier en `microbit-1-gateway.hex`

### Étape 2: Compiler Micro:bit #2 (Receiver)

1. **Nouveau projet** → Nommer "Receiver"
2. **Cliquer sur "JavaScript"**
3. **Supprimer** tout le code
4. **Copier-coller** le contenu de `microbit-2-receiver-MAKECODE.ts`
5. **Télécharger** → Fichier `microbit-Receiver.hex`
6. **Renommer** en `microbit-2-receiver.hex`

### Étape 3: Installer sur les micro:bits

**Micro:bit #1:**
1. Connecter en USB
2. Glisser `microbit-1-gateway.hex` sur le lecteur MICROBIT
3. Attendre le transfert (LED jaune clignote)
4. Déconnecter

**Micro:bit #2:**
1. Connecter en USB
2. Glisser `microbit-2-receiver.hex` sur le lecteur MICROBIT
3. Attendre le transfert
4. Déconnecter

---

## 📄 Fichiers à utiliser

### Pour MakeCode (FACILE ✅):
- `microbit-1-gateway-MAKECODE.ts` → Copier dans MakeCode
- `microbit-2-receiver-MAKECODE.ts` → Copier dans MakeCode

### Codes C++ (RÉFÉRENCE UNIQUEMENT):
- `microbit-1-gateway/source/main.cpp` → Code C++ pur (compilation complexe)
- `microbit-2-receiver/source/main.cpp` → Code C++ pur (compilation complexe)

---

## 🔐 Caractéristiques du chiffrement

Les deux versions (TypeScript et C++) utilisent:
- **Algorithme**: XOR symétrique
- **Clé**: `90` (0x5A en hexadécimal)
- **Fonction**: Identique pour chiffrer et déchiffrer

**Exemple:**
```
Message: "LAT;45.740320"
Chiffré: [caractères non imprimables]
Déchiffré: "LAT;45.740320"
```

---

## ✅ Vérification après installation

### Micro:bit #1 (Gateway):
1. Connecter en USB sur PC #1
2. Affiche "M1" puis icône diamant
3. Quand il reçoit des données série → LED "R" puis "T"

### Micro:bit #2 (Receiver):
1. Connecter en USB sur PC #2
2. Affiche "M2" puis icône cible
3. Quand il reçoit radio → LED "R" puis "T"

---

## 🧪 TEST COMPLET

### 1. Préparer les micro:bits
```
✅ M1: Flashé avec microbit-1-gateway.hex
✅ M2: Flashé avec microbit-2-receiver.hex
✅ M1 connecté sur PC #1 (COM6)
✅ M2 connecté sur PC #2 (COM4)
```

### 2. Lancer PC #2 (récepteur)
```powershell
cd PC2_Java
Double-cliquer: LANCER_RECEPTEUR.bat
```

### 3. Lancer PC #1 (émetteur)
```powershell
cd PC1_Java
Double-cliquer: LANCER_GPS_INCENDIE.bat
```

### 4. Observer
```
PC #1 → M1 (LED R→T) → Radio → M2 (LED R→T) → PC #2
```

**Si tout fonctionne:**
- PC #1 affiche envoi positions GPS
- M1 LED clignote R→T
- M2 LED clignote R→T  
- PC #2 affiche réception positions GPS

---

## 🐛 Dépannage

**Problème: MakeCode ne compile pas**
- Vérifier que tout le code est copié
- Vérifier pas de caractères étranges
- Réessayer avec nouveau projet

**Problème: Fichier .hex ne se transfère pas**
- Vérifier câble USB fonctionnel
- Vérifier micro:bit reconnu (lecteur MICROBIT visible)
- Réessayer avec autre port USB

**Problème: LED ne s'allume pas**
- Vérifier firmware correctement installé
- Vérifier connexions USB
- Vérifier que PC #1 envoie bien des données

**Problème: Données corrompues sur PC #2**
- Vérifier même clé XOR (90) dans les deux codes
- Vérifier même groupe radio (1)
- Reflasher les firmwares

---

## 📊 Comparaison des méthodes

| Méthode | Difficulté | Temps | Résultat |
|---------|-----------|-------|----------|
| **MakeCode** | ⭐ Facile | 5 min | ✅ Fichiers .hex prêts |
| **C++ natif** | ⭐⭐⭐⭐⭐ Expert | 2-3h | ✅ Même résultat |

**Recommandation**: Utiliser **MakeCode** - même résultat, 100x plus rapide!

---

## 🎯 RÉSUMÉ - Étapes rapides

1. ✅ Ouvrir https://makecode.microbit.org/
2. ✅ Créer projet "Gateway"
3. ✅ Copier code `microbit-1-gateway-MAKECODE.ts`
4. ✅ Télécharger .hex
5. ✅ Répéter pour "Receiver" avec `microbit-2-receiver-MAKECODE.ts`
6. ✅ Glisser les 2 fichiers .hex sur les micro:bits
7. ✅ Tester avec PC1_Java et PC2_Java

**TEMPS TOTAL**: ~10 minutes

---

## 💡 Note finale

Les fichiers `.hex` générés par MakeCode sont **exactement aussi performants** que la compilation C++ native.

MakeCode utilise le **même compilateur ARM** en arrière-plan, mais simplifie tout le processus.

Pour un projet éducatif, c'est la **meilleure solution** ! 🎓
