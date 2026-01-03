# COMPILATION C++ MICRO:BIT - SOLUTION FONCTIONNELLE

## ⚠️ Problème avec Yotta
Yotta est **déprécié** et ne fonctionne pas avec Python 3.13+

## ✅ SOLUTION 1: Docker (LA MEILLEURE)

### Installer Docker Desktop
1. Télécharger: https://www.docker.com/products/docker-desktop/
2. Installer et redémarrer Windows
3. Vérifier: `docker --version`

### Compiler avec Docker

**Pour micro:bit #1 (Gateway):**
```powershell
cd "d:\Cours\Projet_transversale\Microbit_CPP\microbit-1-gateway"

# Créer Dockerfile
@"
FROM ghcr.io/armmbed/mbed-os-env:latest
WORKDIR /build
COPY . .
RUN yotta target bbc-microbit-classic-gcc && yotta build
"@ | Out-File -Encoding ASCII Dockerfile

# Compiler
docker build -t microbit-gateway .
docker create --name temp-gateway microbit-gateway
docker cp temp-gateway:/build/build/bbc-microbit-classic-gcc/source/microbit-gateway-combined.hex .
docker rm temp-gateway

# Le fichier .hex est prêt!
```

**Pour micro:bit #2 (Receiver):**
```powershell
cd "d:\Cours\Projet_transversale\Microbit_CPP\microbit-2-receiver"

@"
FROM ghcr.io/armmbed/mbed-os-env:latest
WORKDIR /build
COPY . .
RUN yotta target bbc-microbit-classic-gcc && yotta build
"@ | Out-File -Encoding ASCII Dockerfile

docker build -t microbit-receiver .
docker create --name temp-receiver microbit-receiver
docker cp temp-receiver:/build/build/bbc-microbit-classic-gcc/source/microbit-receiver-combined.hex .
docker rm temp-receiver
```

---

## ✅ SOLUTION 2: Plateforme en ligne (PLUS SIMPLE)

### Utiliser Mbed Online Compiler
1. Aller sur: https://os.mbed.com/
2. Créer un compte gratuit
3. **New Program** → Sélectionner "BBC micro:bit"
4. Copier le code C++ dans `main.cpp`
5. **Compile** → Télécharger le .hex

---

## ✅ SOLUTION 3: ARM GCC + Makefile manuel (EXPERT)

### Installer ARM GCC
1. Télécharger: https://developer.arm.com/downloads/-/gnu-rm
2. Installer dans `C:\Program Files (x86)\GNU Arm Embedded Toolchain`
3. Ajouter au PATH

### Installer CMake
```powershell
winget install Kitware.CMake
```

### Installer Ninja
```powershell
winget install Ninja-build.Ninja
```

### Compiler manuellement
```powershell
cd "d:\Cours\Projet_transversale\Microbit_CPP\microbit-1-gateway"

# Créer CMakeLists.txt
@"
cmake_minimum_required(VERSION 3.10)
project(microbit-gateway)

set(CMAKE_SYSTEM_NAME Generic)
set(CMAKE_SYSTEM_PROCESSOR arm)

set(CMAKE_C_COMPILER arm-none-eabi-gcc)
set(CMAKE_CXX_COMPILER arm-none-eabi-g++)

add_executable(microbit-gateway source/main.cpp)
"@ | Out-File -Encoding ASCII CMakeLists.txt

# Compiler
cmake -G Ninja -DCMAKE_BUILD_TYPE=Release .
ninja
```

---

## 🎯 RECOMMANDATION FINALE

**Pour ton projet scolaire**, je recommande **DOCKER** car:
✅ Installation simple (1 logiciel)
✅ Tout est pré-configuré
✅ Fonctionne à coup sûr
✅ Même environnement que les pros

**Alternative rapide**: **Mbed Online** (pas d'installation locale)

---

## 📝 Prochaines étapes

1. **Choisis une méthode** (Docker recommandé)
2. **Installe les outils** nécessaires
3. **Lance la compilation** avec les commandes ci-dessus
4. **Récupère les .hex** générés
5. **Glisse-dépose** sur les micro:bits

Dis-moi quelle méthode tu préfères et je t'aide à la configurer ! 🚀
