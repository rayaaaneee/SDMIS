# System Patterns
- REST API (Spring Boot) at port 8081; WebSocket/STOMP at /api/ws (client builds URL via getWebSocketUrl).
- Frontend uses fetchWithAuth with Keycloak tokens; API URLs built via getApiUrl (prefix /api, optional base URL).
- Docker Compose orchestrates API, frontend, Keycloak, Postgres, MongoDB, RabbitMQ, Grafana, decision-engine.