# Project Brief

## Goal
Create a comprehensive emergency response management system (SDMIS - Système de Gestion des Moyens d'Intervention des Sapeurs-pompiers) that enables fire departments to track and manage vehicles, personnel, fire stations, and incidents in real-time. The system provides both operational (map-based tracking) and administrative (CRUD operations) interfaces.

## Scope
- Deliver a React TypeScript web application with Material UI components for administration
- Implement Kotlin Spring Boot REST API with JPA repositories for data persistence
- Integrate Keycloak for secure authentication and authorization
- Enable real-time vehicle tracking via WebSocket/STOMP connections
- Provide full CRUD operations for vehicles, fire stations (casernes), and firefighters (pompiers)
- Display interactive map with vehicle positions, incidents, and fire station locations
- Support incident management with team assignments and real-time status updates
- Persist all data in PostgreSQL database with proper relationships

## Out of Scope
- Mobile native applications (web responsive design only)
- Offline mode or local data caching
- Integration with external emergency services APIs
- Advanced analytics and reporting dashboards
- Public-facing incident information portal

## Success Criteria
- Functional admin interface with working CRUD operations for all entities
- Real-time map updates showing vehicle movements and incident locations
- Secure authentication flow with automatic token refresh
- Clean separation between API service layer and UI components
- Comprehensive error handling with user-friendly feedback messages
- Memory bank kept current to preserve context between sessions
