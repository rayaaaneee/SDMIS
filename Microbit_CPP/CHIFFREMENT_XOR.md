# 🔐 Chiffrement XOR + Checksum - Documentation

## 📋 Vue d'ensemble

**Version** : Phase 1 (XOR + Checksum)  
**Date** : 2026-01-03  
**Branche Git** : `feature/xor-encryption`

Cette implémentation ajoute une couche de **chiffrement léger** et de **vérification d'intégrité** aux communications GPS entre les micro:bits.

---

## 🔑 Clé secrète

```cpp
const char SECRET_KEY[] = "LYON_POMPIERS_2026_SECRET_KEY";
const int KEY_LENGTH = 29;
```

⚠️ **IMPORTANT** : La même clé doit être présente dans **M1 ET M2** !

---

## 🛡️ Fonctionnement du chiffrement

### **M1 (Gateway) - Chiffrement**

#### Étape 1 : Réception GPS
```
Message clair : "45.750263,4.844897"
Taille        : 18 bytes
```

#### Étape 2 : Chiffrement XOR
```cpp
for (int i = 0; i < len; i++) {
    data[i] ^= SECRET_KEY[i % KEY_LENGTH];
}
```

Chaque caractère est XORé avec la clé secrète (rotation circulaire).

**Exemple** :
```
'4' XOR 'L' = 0x34 XOR 0x4C = 0x78 ('x')
'5' XOR 'Y' = 0x35 XOR 0x59 = 0x6C ('l')
...
```

#### Étape 3 : Calcul du Checksum
```cpp
uint8_t checksum = 0;
for (int i = 0; i < len; i++) {
    checksum ^= (uint8_t)data[i];
}
data[len] = checksum;  // Ajouter à la fin
```

Le checksum est un XOR de tous les bytes chiffrés.

#### Résultat final
```
Message chiffré : [bytes aléatoires] + [checksum]
Taille          : 19 bytes (18 + 1)
```

### **M2 (Receiver) - Déchiffrement**

#### Étape 1 : Réception radio
```
Message reçu : 19 bytes de données chiffrées
```

#### Étape 2 : Vérification du Checksum
```cpp
uint8_t receivedChecksum = data[len-1];
uint8_t calculatedChecksum = 0;

for (int i = 0; i < len-1; i++) {
    calculatedChecksum ^= data[i];
}

if (receivedChecksum != calculatedChecksum) {
    return false;  // Message corrompu !
}
```

Si le checksum ne correspond pas → **affichage "E" (Error)**, message rejeté.

#### Étape 3 : Déchiffrement XOR
```cpp
for (int i = 0; i < len-1; i++) {
    data[i] ^= SECRET_KEY[i % KEY_LENGTH];
}
```

XOR est **réversible** : appliquer 2x XOR redonne le message original.

#### Résultat final
```
Message clair : "45.750263,4.844897"
→ Envoyé à PC2 via série USB
```

---

## 📊 Indicateurs LED

### **M1 (Gateway)**
- **"M1"** : Démarrage
- **"R"** : Réception depuis PC1 (série USB)
- **"T"** : Transmission radio (chiffré)

### **M2 (Receiver)**
- **"M2"** : Démarrage
- **"R"** : Réception radio valide (checksum OK)
- **"E"** : Erreur checksum (message corrompu)

---

## 🔒 Niveau de sécurité

### ✅ **Protection contre :**
- Écoute passive basique (données illisibles sans la clé)
- Corruption de message (détection par checksum)
- Interférence radio (messages corrompus rejetés)

### ❌ **Vulnérable à :**
- Analyse fréquentielle avancée (XOR simple)
- Attaque par force brute (clé visible dans le code)
- Replay attacks (pas de nonce/timestamp)

### 🎯 **Verdict**
Sécurité **suffisante** pour :
- Projet pédagogique
- Démonstration de concept
- Protection contre écoute passive non ciblée

**PAS suffisant** pour :
- Données ultra-sensibles
- Environnement militaire
- Protection contre attaquant déterminé

---

## 🚀 Compilation

```bash
# Démarrer Docker Desktop
# Puis dans PowerShell :

cd "d:\Cours\Projet_transversale\Microbit_CPP"

# Compiler M1
.\COMPILER_GATEWAY.bat

# Compiler M2
.\COMPILER_RECEIVER.bat
```

### **Fichiers .hex générés**
- `microbit-1-gateway/build/bbc-microbit-classic-gcc/source/microbit-gateway-combined.hex`
- `microbit-2-receiver/build/bbc-microbit-classic-gcc/source/microbit-receiver-combined.hex`

---

## 🧪 Test

1. **Flasher les micro:bits** avec les nouveaux .hex
2. **Lancer PC1** : `TestGPS.java` (envoi GPS)
3. **Lancer PC2** : `TestGPSReception.java` (réception)

### **Résultat attendu**
PC2 doit recevoir les coordonnées GPS **déchiffrées** correctement.

Si M2 affiche **"E"** fréquemment :
- Vérifier que les clés sont identiques dans M1 et M2
- Vérifier la qualité du signal radio (distance, obstacles)

---

## 📈 Évolution future : AES-128-CCM

Phase 2 (si temps disponible) :
- Chiffrement **AES-128** (standard militaire)
- Mode **CCM** (authentification intégrée)
- Protection contre replay attacks
- Sécurité maximale

Estimation : **+4-6h de développement**

---

## 📝 Changelog

### Version 1.0 - 2026-01-03
- ✅ Chiffrement XOR implémenté
- ✅ Checksum pour vérification d'intégrité
- ✅ Détection erreurs (affichage "E")
- ✅ Clé secrète : `LYON_POMPIERS_2026_SECRET_KEY`
- ✅ Compatible avec système GPS existant

---

**Branche Git** : `feature/xor-encryption`  
**Version sans chiffrement** : Branche `master` (commit `a2b3eb2`)
