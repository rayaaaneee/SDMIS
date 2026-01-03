# Utiliser PlatformIO qui supporte micro:bit et compile le C++
FROM python:3.11-slim

# Installer PlatformIO et dépendances
RUN apt-get update && apt-get install -y \
    git \
    wget \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --upgrade pip \
    && pip install platformio

WORKDIR /project

# Initialiser projet PlatformIO pour micro:bit
RUN pio init --board bbcmicrobit

# Copier le code source
COPY source/main.cpp src/

# Compiler le projet
RUN pio run

# Le fichier .hex sera dans .pio/build/bbcmicrobit/firmware.hex
