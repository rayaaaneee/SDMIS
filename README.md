# SDMIS (Système de Direction et de Mobilité des Incidents de Secours)

Ce dépôt contient le backend (API), le client frontend, les configurations d'infrastructure (Docker), des outils de simulation et des fichiers de provisioning pour la surveillance (Grafana).

**Objectif**: Fournir une plateforme de simulation et d'exploitation pour la gestion des incidents (véhicules, casernes, incidents) avec API, interface web, authentification Keycloak, et observabilité via Grafana.

## Contenu principal
- `api/`: service backend Kotlin/Gradle (SDMIS API).
- `client/`: frontend (Vite + React/TypeScript).
- `grafana/`: dashboards et provisioning pour Grafana.
- `keycloak/`: configuration et export de realm Keycloak.
- `simulation/Simul_sdm`: simulateur Java (Swing) + scripts d'exécution.
- `bdd/init-db`: scripts d'initialisation PostgreSQL et MongoDB.

## Prérequis
- Docker & Docker Compose
- Java 17+ (pour exécuter le simulateur localement)
- Maven (optionnel, pour la version OpenStreetMap du simulateur)

## Démarrage rapide (dev / local)
1. Lancer les services (Postgres, Keycloak, RabbitMQ, MongoDB, API, client, Grafana) :

```bash
docker compose up -d
```

2. Vérifier les services :

```bash
docker ps
```

3. Accéder aux interfaces principales :
- Frontend: http://localhost:5173
- API: http://localhost:8081 (selon configuration)
- Keycloak Admin: http://localhost:8080 (admin/admin par défaut)
- Grafana: http://localhost:3000 (admin:root / root)
- RabbitMQ Management: http://localhost:15672 (guest/guest ou admin/admin selon compose)

## Grafana
- Les configurations provisionnées se trouvent dans `grafana/provisioning/`.
- Datasources créées : PostgreSQL (`postgresql`), Keycloak DB (`keycloak-db`), MongoDB (`mongodb`), RabbitMQ (`rabbitmq`).
- Dashboard principal: `grafana/dashboards/sdmis-overview.json`.

Si Grafana affiche "You do not currently have a default database configured", vérifiez `grafana/provisioning/datasources/datasources.yml` et redémarrez Grafana:

```bash
docker compose restart grafana
```

## Simulation (Simul_sdm)
- Chemin: `simulation/Simul_sdm`
- Scripts utiles:
	- `run.sh`: compilation et exécution rapide (sans Maven)
	- `run-with-auth.sh`: exécution avec configuration Keycloak
	- `run-maven.sh`: compilation et exécution via Maven (OpenStreetMap)
	- `install-maven.sh` / `quick-install-maven.sh`: aide à l'installation de Maven
	- `test-rabbitmq-publish.sh`: test de publication RabbitMQ

Exécution rapide (Linux/macOS):

```bash
cd simulation/Simul_sdm
./run.sh
```

Si des erreurs de compilation surviennent, exécutez `./test-quick.sh` ou utilisez Maven (`./run-maven.sh`) si vous avez besoin des dépendances OSM.

## API & Développement backend
- Le backend se trouve dans `api/` et utilise Gradle Kotlin DSL.
- Pour lancer localement (dev) :

```bash
cd api
./gradlew bootRun
```

Consultez `api/HELP.md` et `api/test-api.http` pour les endpoints et tests rapides.

## Base de données
- PostgreSQL est provisionné via `bdd/init-db/*.sql` et `bdd/init-db/*.js` (MongoDB se configure dans le dossier `bdd`).
- Le nom de la base principale: `sdmis_db` (utilisateur `sdmis_user`).

## Observabilité et Debug
- Grafana dashboards: `grafana/dashboards`.
- Si des panels retournent "NO DATA", vérifier que les requêtes utilisent les bons noms de tables (ex. `incident`, `vehicule`, `caserne`, `utilisateur`).

## Tests & Intégration
- Tests d'intégration et scripts de vérification sont présents dans `test-integration.md` et `test-casernes-endpoint.md`.

## Contribuer
- Ouvrez une issue pour proposer des changements.
- Respectez les conventions de commit et créez des branches descriptives pour PRs.

## Ressources utiles (fichiers clés)
- `docker-compose.yml` : orchestrateur local.
- `grafana/provisioning/datasources/datasources.yml` : datasources Grafana.
- `grafana/dashboards/sdmis-overview.json` : dashboard principal.
- `simulation/Simul_sdm/run.sh` : script de lancement du simulateur.

---

Si tu veux, je peux :
- Prévisualiser le README ici même.
- Ajouter des exemples d'appels API ou des captures d'écran pour le dashboard.
- Générer un fichier `CONTRIBUTING.md` ou des scripts d'initialisation supplémentaires.

© Projet SDMIS
cd <project root>
