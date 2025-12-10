# SDMIS - Système Départemental et Métropolitain d'Incendie et de Secours

![Status](https://img.shields.io/badge/status-development-orange) ![Docker](https://img.shields.io/badge/docker-compose-blue) ![Python](https://img.shields.io/badge/python-3.11-yellow) ![React](https://img.shields.io/badge/react-19-cyan)

**SDMIS** est une plateforme complète de gestion opérationnelle des secours. Elle permet la gestion en temps réel des incidents, le suivi de la flotte de véhicules de secours, et la coordination des interventions.

## 🏗 Architecture

Le projet est conçu comme une application micro-services conteneurisée :

| Service | Technologie | Port (Hôte) | Description |
| :--- | :--- | :--- | :--- |
| **Frontend** | React, Vite, TypeScript | `Local` | Interface utilisateur SPA (Single Page Application). |
| **Backend API** | Flask (Python) | `5000` | API RESTful gérant la logique métier. |
| **Base de données** | PostgreSQL 16 | `5432` | Persistance des données (Incidents, Véhicules, etc.). |
| **Authentification** | Keycloak | `8080` | Gestionnaire d'identité (IAM) et SSO. |
| **Administration BDD**| PgAdmin 4 | `5050` | Interface graphique pour gérer PostgreSQL. |
| **Messaging** | RabbitMQ | `5672` / `15672` | Broker de messages pour l'asynchronisme et l'IoT. |

## 🚀 Démarrage Rapide

### Prérequis
* [Docker](https://www.docker.com/) & Docker Compose
* [Node.js](https://nodejs.org/) (v20+ recommandé) pour le frontend

### 1. Lancement de l'Infrastructure (Backend + BDD + Services)
Les services backend sont orchestrés via Docker.

```bash
# Construire et lancer les conteneurs en arrière-plan
docker-compose up -d --build