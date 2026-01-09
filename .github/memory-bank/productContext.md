# Product Context

## Problem Statement
The SDMIS (Système de Gestion des Moyens d'Intervention des Sapeurs-pompiers) project requires a comprehensive emergency response management system for fire departments. The system must enable real-time tracking of vehicles, personnel (firefighters/pompiers), fire stations (casernes), and incidents while providing administrative tools for managing these resources.

## User Experience Goals
- Immediate access to current status of all emergency response resources
- Intuitive administration interface for managing vehicles, fire stations, and personnel
- Real-time updates of vehicle positions and incident status on interactive map
- Clear visual feedback for all CRUD operations with proper error handling
- Seamless authentication via Keycloak with automatic token management

## Key User Flows
1. Admin logs in -> accesses admin page -> views all vehicles/barracks/firefighters -> performs CRUD operations -> receives immediate feedback
2. Admin creates vehicle -> fills form with immatriculation, statut, disponibilite -> API validates -> vehicle appears in list
3. Admin assigns firefighter to caserne -> selects from caserne dropdown -> API creates association -> firefighter linked to station
4. User views map -> sees real-time positions of vehicles -> clicks on incident -> views assigned resources
5. System tracks vehicle movements -> updates positions in database -> broadcasts to connected clients via WebSocket

## Audience
- Fire department administrators who manage resources
- Emergency dispatchers who coordinate responses
- Fire station commanders who oversee operations
- System administrators who configure and maintain the platform
