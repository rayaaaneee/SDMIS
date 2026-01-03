# 📦 Kit Récepteur PC #2

## 🎯 À quoi sert ce dossier ?

Ce dossier contient **tout ce qu'il faut** pour configurer le **PC #2** (récepteur) dans le système de communication PC ↔ micro:bit.

Tu n'as qu'à **copier ce dossier** sur le PC #2 et suivre les instructions !

---

## 📂 Contenu

```
PC2_Recepteur/
├── 📄 README.md                                # Ce fichier
├── 📄 INSTALLATION_PC2.md                      # Guide d'installation complet ⭐
├── 📄 DIFFERENCE_NORMAL_DEBUG.md               # Explications Normal vs DEBUG
├── ⚙️ pom.xml                                  # Configuration Maven
├── 🚀 LANCER.bat                               # Script de lancement Windows
├── 📟 microbit-2-recepteur-avec-serie.ts       # Code micro:bit #2 à flasher
└── src/main/java/com/microbit/
    ├── MicrobitLink.java                       # Classe communication série
    └── Recepteur.java                          # Application de réception
```

---

## 🚀 Démarrage rapide

### 1️⃣ Copier ce dossier sur le PC #2

Copie **tout le dossier `PC2_Recepteur`** sur le PC #2 (clé USB, réseau, etc.)

### 2️⃣ Lire le guide d'installation

📖 **Ouvre `INSTALLATION_PC2.md`** et suis les étapes :
- Installer Java
- Installer Maven
- Flasher le micro:bit #2
- Compiler le projet
- Lancer l'application

### 3️⃣ Lancer l'application

**Option A : Script automatique**
- Double-cliquer sur `LANCER.bat`

**Option B : Ligne de commande**
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

---

## ⚠️ IMPORTANT : Flasher le micro:bit #2

Le micro:bit #2 **DOIT** être flashé avec le code **`microbit-2-recepteur-avec-serie.ts`** !

Ce code permet au micro:bit #2 d'envoyer les données reçues en radio **vers le PC #2 via USB**.

Sans ce code, le PC #2 ne recevra **RIEN** !

### Comment flasher ?

1. Ouvrir https://makecode.microbit.org/
2. Créer un nouveau projet
3. Passer en mode **JavaScript**
4. Copier **tout le contenu** de `microbit-2-recepteur-avec-serie.ts`
5. Coller dans l'éditeur MakeCode
6. Télécharger le `.hex`
7. Copier sur le micro:bit #2

✅ Le micro:bit affiche **"M2"** au démarrage

---

## 📊 Fonctionnement

```
PC #1 (Émetteur)
    │
    │ USB/Série (COM6)
    ▼
micro:bit #1 (Passerelle)
    │
    │ Radio 2.4GHz
    ▼
micro:bit #2 (Récepteur)
    │
    │ USB/Série (COM4)
    ▼
PC #2 (Récepteur)  ⬅️ TU ES ICI !
```

Le PC #2 reçoit toutes les données envoyées depuis le PC #1 !

---

## 📝 Ce que tu verras

Quand l'application tourne, tu verras :

```
╔═══════════════════════════════════════════╗
║  RÉCEPTEUR PC #2 ← micro:bit #2          ║
╚═══════════════════════════════════════════╝

▶ En attente de données du micro:bit #2...

📥 [14:32:15] Message #1 : 0
   └─ Valeur: 0

📥 [14:32:17] Message #2 : SPEED;5
   ├─ Type  : SPEED
   └─ Valeur: 5

📥 [14:32:19] Message #3 : SPEED;10
   ├─ Type  : SPEED
   └─ Valeur: 10
...
```

---

## ❓ Questions fréquentes

### Q : Dois-je installer le projet complet du PC #1 ?

**Non !** Ce dossier est autonome. Il contient uniquement ce qui est nécessaire pour la réception.

### Q : Quelle est la différence entre Normal et DEBUG pour micro:bit #1 ?

📖 Lis `DIFFERENCE_NORMAL_DEBUG.md` pour tous les détails.

**Résumé** :
- **Normal** : affiche les valeurs 500ms (flux rapide)
- **DEBUG** : affiche les valeurs 1000ms (mieux pour voir)

### Q : Le PC #2 doit-il être allumé en premier ?

**Oui, c'est mieux !** Lance le récepteur sur PC #2 **AVANT** l'émetteur sur PC #1.

### Q : Puis-je utiliser un autre port que COM4 ?

**Oui !** L'application te demandera quel port utiliser au démarrage.

---

## 🐛 Problèmes courants

### ❌ "Aucun message reçu"

1. Le micro:bit #2 est-il flashé avec `microbit-2-recepteur-avec-serie.ts` ? ⚠️
2. Le PC #1 envoie-t-il des données ?
3. La communication radio fonctionne-t-elle ? (micro:bit #2 affiche les valeurs)

### ❌ "Port COM occupé"

Ferme MakeCode et tous les programmes qui utilisent le port série.

### ❌ "mvn non reconnu"

Ajoute Maven au PATH :
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
```

---

## 📚 Documentation

| Fichier | Description |
|---------|-------------|
| **INSTALLATION_PC2.md** | Guide complet étape par étape |
| **DIFFERENCE_NORMAL_DEBUG.md** | Explications Normal vs DEBUG |
| **LANCER.bat** | Script de lancement automatique |

---

## ✅ Checklist avant de commencer

- [ ] Java installé sur le PC #2
- [ ] Maven installé sur le PC #2
- [ ] micro:bit #2 flashé avec **`microbit-2-recepteur-avec-serie.ts`** ⚠️
- [ ] micro:bit #2 branché en USB sur le PC #2
- [ ] Port COM identifié
- [ ] Dossier `PC2_Recepteur` copié sur le PC #2

---

## 🎉 C'est tout !

Le dossier est **prêt à l'emploi**. Copie-le sur le PC #2 et suis `INSTALLATION_PC2.md` !

**Bon test !** 🚀
