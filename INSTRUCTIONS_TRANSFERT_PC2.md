# 📦 DOSSIER PC2_Recepteur - Prêt à transférer !

## ✅ Ce qui a été créé

Un dossier complet **`PC2_Recepteur`** prêt à être copié sur le PC #2.

**Localisation** : `d:\Cours\Projet_transversale\PC2_Recepteur\`

---

## 📂 Contenu du dossier

```
PC2_Recepteur/
│
├── 📄 README.md                                # Vue d'ensemble et démarrage rapide
├── 📄 INSTALLATION_PC2.md                      # Guide installation détaillé ⭐⭐⭐
├── 📄 DIFFERENCE_NORMAL_DEBUG.md               # Explications Normal vs DEBUG
│
├── ⚙️ pom.xml                                  # Configuration Maven
├── 🚀 LANCER.bat                               # Script lancement Windows (optionnel)
│
├── 📟 microbit-2-recepteur-avec-serie.ts       # Code à flasher sur micro:bit #2
│
└── src/main/java/com/microbit/
    ├── MicrobitLink.java                       # Classe communication série
    └── Recepteur.java                          # Application réception
```

**Taille totale** : ~50 Ko (très léger !)

---

## 🎯 Comment l'utiliser

### Sur ton PC actuel (PC #1)

1. **Copier le dossier** `PC2_Recepteur` sur :
   - Clé USB
   - Réseau partagé
   - Email / Cloud (Dropbox, Drive, etc.)

### Sur le PC #2

1. **Coller** le dossier où tu veux
2. **Ouvrir** `INSTALLATION_PC2.md`
3. **Suivre** les étapes :
   - Installer Java
   - Installer Maven
   - Flasher micro:bit #2
   - Compiler
   - Lancer

**C'est tout !** Le dossier est autonome, il contient **tout ce qu'il faut**.

---

## 📋 Instructions pour le PC #2 (résumé)

### Étape 1 : Installer Java + Maven

```powershell
# Java : télécharger sur https://adoptium.net/

# Maven : installation automatique
New-Item -ItemType Directory -Path "C:\Maven" -Force
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip" -OutFile "C:\Maven\maven.zip"
Expand-Archive -Path "C:\Maven\maven.zip" -DestinationPath "C:\Maven" -Force
```

### Étape 2 : Flasher le micro:bit #2

1. Ouvrir https://makecode.microbit.org/
2. Créer nouveau projet en JavaScript
3. Copier **tout** `microbit-2-recepteur-avec-serie.ts`
4. Coller dans MakeCode
5. Télécharger `.hex`
6. Copier sur micro:bit #2
7. Vérifier : affiche "M2" ✅

### Étape 3 : Compiler et lancer

```powershell
cd [chemin_vers_PC2_Recepteur]
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn clean compile
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

Entrer le port COM (ex: COM4) et c'est parti ! 🚀

---

## ❓ Réponse à ta question : Normal vs DEBUG

### 📟 `microbit-1-passerelle.ts` (NORMAL)
- Affiche les valeurs pendant **500ms**
- Flux rapide
- Pour production/utilisation quotidienne

### 🔧 `microbit-1-passerelle-DEBUG.ts` (DEBUG)
- Affiche les valeurs pendant **1000ms** (2× plus long)
- Meilleure visibilité
- Pour démarrage/tests/débogage

**La SEULE différence** : durée de `basic.pause()` (500ms vs 1000ms)

**Recommandation** :
- **Démarrer** avec DEBUG (tu vois mieux)
- **Passer** en Normal quand tout fonctionne bien

📖 **Détails complets** : voir `PC2_Recepteur\DIFFERENCE_NORMAL_DEBUG.md`

---

## ✅ Checklist de transfert

Avant de transférer le dossier au PC #2 :

- [x] Dossier `PC2_Recepteur` créé
- [x] Tous les fichiers présents
- [x] Code Java compilable
- [x] Code micro:bit prêt à flasher
- [x] Documentation complète
- [x] Script de lancement Windows

**Le dossier est 100% prêt !** ✅

---

## 🎯 Ordre de démarrage recommandé

1. **PC #2** : Flasher micro:bit #2 + lancer Recepteur
2. **PC #1** : Lancer TestSimple ou Main
3. Observer les données arriver sur PC #2 ! 🎉

---

## 📊 Flux complet du système

```
┌─────────────┐   USB/Série    ┌──────────────┐   Radio      ┌──────────────┐   USB/Série    ┌─────────────┐
│   PC #1     │ ═══════════════>│ micro:bit #1 │ ~~~~~~~~~~~~>│ micro:bit #2 │═══════════════>│   PC #2     │
│  (actuel)   │                 │  Passerelle  │              │  + Série USB │                │  (nouveau)  │
│  TestSimple │ <═══════════════│  Série↔Radio │ <~~~~~~~~~~~~│  Récepteur   │                │  Recepteur  │
└─────────────┘   COM6, 115200  └──────────────┘   Groupe 1   └──────────────┘   COM4, 115200 └─────────────┘
```

---

## 🎁 Bonus : Script de lancement Windows

Le fichier `LANCER.bat` permet de lancer l'application en **double-cliquant** (sans taper de commandes).

Il :
1. Vérifie que Maven est installé
2. Lance automatiquement l'application
3. Gère les erreurs

**Usage** : Double-clic sur `LANCER.bat` et c'est parti !

---

## 💡 Conseils pratiques

### Pour le test initial
1. Utilise `microbit-1-passerelle-DEBUG.ts` sur micro:bit #1
2. Délai d'envoi Java : 2000ms (dans TestSimple.java)
3. Tu verras bien chaque valeur sur les micro:bits ET sur PC #2

### Pour la production
1. Passe à `microbit-1-passerelle.ts` (normal)
2. Réduis les délais si besoin
3. Flux plus rapide

---

## 📞 Si problème sur le PC #2

**Vérifier dans l'ordre** :

1. ✅ Java installé ? → `java -version`
2. ✅ Maven installé ? → `mvn -version` (ou script utilise chemin complet)
3. ✅ micro:bit #2 flashé avec le BON code ?
4. ✅ micro:bit #2 branché en USB ?
5. ✅ Port COM correct ?
6. ✅ Aucun autre programme n'utilise le port ?
7. ✅ PC #1 envoie bien des données ?
8. ✅ Communication radio fonctionne ? (micro:bit #2 affiche les valeurs)

---

## 🎉 Résumé

✅ **Dossier créé** : `d:\Cours\Projet_transversale\PC2_Recepteur\`
✅ **Prêt à transférer** : Copie le dossier sur clé USB / réseau
✅ **Autonome** : Tout est inclus (code + doc)
✅ **Documenté** : Guide complet dans `INSTALLATION_PC2.md`
✅ **Testé** : Code compilable et fonctionnel

**Il ne reste plus qu'à copier le dossier sur le PC #2 !** 🚀

---

## 📚 Documents à lire sur le PC #2

1. **En premier** : `README.md` (vue d'ensemble)
2. **Pour installer** : `INSTALLATION_PC2.md` (étapes détaillées)
3. **Pour comprendre** : `DIFFERENCE_NORMAL_DEBUG.md` (optionnel)

**Bon transfert et bon test !** 🎊
