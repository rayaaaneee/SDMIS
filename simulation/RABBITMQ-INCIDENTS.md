# Publication d'incidents via RabbitMQ

## Vue d'ensemble

Le simulateur Java peut maintenant publier des incidents directement dans la queue RabbitMQ `incidents.in`, permettant une intégration temps réel avec l'API Spring Boot et le frontend React.

## Architecture

```
Simulateur Java (GUI)
    ↓ Publish message
RabbitMQ Queue (incidents.in)
    ↓ Consume message
API Spring Boot (IncidentQueueListener)
    ↓ Save to DB + Publish WebSocket
Frontend React (STOMP subscription)
    ↓ Display on map
```

## Format du message

Le message publié dans `incidents.in` suit le format du DTO `IncidentMessage` :

```json
{
  "type": "fire",
  "latitude": 45.750,
  "longitude": 4.850,
  "gravite": 3,
  "statut": "NEW"
}
```

### Types d'incidents reconnus

- `"fire"` → Icône feu simple
- `"building_fire"` ou `"building fire"` → Icône immeuble en feu

Le mapping automatique depuis les types de la BDD :
- "Feu Appartement" → `building_fire`
- Autres types avec "feu", "incendie", "fire" → `fire`

## Utilisation

### 1. Démarrer l'infrastructure

```powershell
cd c:\4IRC\projet
docker-compose up -d
```

Vérifier que :
- RabbitMQ tourne sur `localhost:5672` (management: `localhost:15672`)
- API Spring Boot est lancée (`localhost:8081`)
- Frontend React tourne (`localhost:5173`)

### 2. Compiler le simulateur

```bash
cd simulation/Simul_sdm
mvn clean package
```

### 3. Lancer le simulateur

```bash
java -jar target/simulation-1.0.0.jar
```

Ou depuis l'IDE : exécuter `fr.cpe.sdmis.sim.Main`

### 4. Créer un incident dans la GUI

1. Dans l'interface du simulateur, aller dans la section "Créer un Incident"
2. Saisir :
   - **Type** : Choisir dans la liste déroulante (ex: "Feu Appartement")
   - **Longitude** : Ex: 4.850
   - **Latitude** : Ex: 45.760
   - **Gravité** : De 1 à 5
3. Cliquer sur le bouton "Créer Incident"
4. L'incident est publié dans RabbitMQ → traité par l'API → visible sur le front

### 5. Vérifier le résultat

- **Dans le simulateur** : La carte se centre sur l'incident
- **Dans le frontend** (`http://localhost:5173`) : L'incident apparaît sur la carte et dans la sidebar
- **Dans RabbitMQ Management** (`http://localhost:15672`) : Voir la queue `incidents.in` et les messages

## Dépendances ajoutées

```xml
<!-- RabbitMQ Java Client -->
<dependency>
    <groupId>com.rabbitmq</groupId>
    <artifactId>amqp-client</artifactId>
    <version>5.20.0</version>
</dependency>

<!-- Gson pour JSON -->
<dependency>
    <groupId>com.google.code.gson</groupId>
    <artifactId>gson</artifactId>
    <version>2.10.1</version>
</dependency>
```

## Configuration RabbitMQ

Par défaut, le simulateur se connecte à :
- **Host** : `localhost`
- **Port** : `5672`
- **User** : `admin`
- **Password** : `admin`
- **Queue** : `incidents.in`

Pour modifier ces valeurs, éditer `RabbitMQPublisher.java` :

```java
private static final String RABBITMQ_HOST = "localhost";
private static final String RABBITMQ_USER = "admin";
// etc.
```

## Flux de traitement côté API

1. `IncidentQueueListener.onIncidentMessage()` reçoit le message
2. L'API :
   - Valide les coordonnées (latitude/longitude requis)
   - Résout le `typeIncident` depuis la table référentielle
   - Sauvegarde l'incident en base
   - Publie via WebSocket (`/topic/incidents`)
3. Le frontend React reçoit la notification STOMP et met à jour la carte

## Troubleshooting

### Erreur de connexion RabbitMQ

```
❌ [RABBIT] Erreur de publication: Connection refused
```

**Solution** : Vérifier que RabbitMQ tourne :
```powershell
docker ps | findstr rabbitmq
```

### L'incident n'apparaît pas sur le front

1. Vérifier les logs de l'API :
   ```powershell
   docker logs sdmis_api
   ```
   Chercher : `[RABBIT] Incident reçu`

2. Vérifier la WebSocket : Console du navigateur → Chercher `[STOMP]`

3. Vérifier que l'API consomme bien la queue :
   - RabbitMQ Management → Queues → `incidents.in` → "Consumers" doit être ≥ 1

### Le type d'incident n'est pas reconnu

Le `IncidentQueueListener` essaie de résoudre le type depuis `type_incident` en base. Si le type n'existe pas, il est créé automatiquement.

Pour vérifier les types disponibles :
```sql
SELECT * FROM type_incident;
```

## Avantages de RabbitMQ vs API REST

✅ **Découplage** : Le simulateur n'a pas besoin d'attendre la réponse de l'API  
✅ **Résilience** : Les messages sont mis en queue même si l'API est temporairement down  
✅ **Performance** : Pas de polling, notification immédiate via WebSocket  
✅ **Scalabilité** : Plusieurs consumers peuvent traiter les incidents en parallèle  

## Exemple de test manuel

### Via PowerShell (sans le simulateur)

```powershell
# Installer pika pour Python
pip install pika

# Script Python pour publier un incident
python -c @"
import pika, json
conn = pika.BlockingConnection(pika.ConnectionParameters('localhost', 5672, credentials=pika.PlainCredentials('admin', 'admin')))
ch = conn.channel()
msg = json.dumps({'type':'fire','latitude':45.75,'longitude':4.85,'gravite':3,'statut':'NEW'})
ch.basic_publish('', 'incidents.in', msg)
print('✅ Incident publié')
conn.close()
"@
```

## Logs utiles

- **Simulateur** : Console Java → Chercher `[RABBIT]`
- **API** : `docker logs -f sdmis_api` → Chercher `[RABBIT]`
- **RabbitMQ** : Management UI → Queued Messages
