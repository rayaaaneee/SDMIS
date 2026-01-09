# Tech Context

## Languages & Frameworks
- HTML5 for structure and canvas element.
- CSS for layout, sticky CVE panel, and retro-styled UI.
- Vanilla JavaScript modules for game logic and state.
- Kotlin/Spring Boot backend API with JPA repositories for data persistence.
- React + TypeScript frontend with Material UI components for admin interface.
- Keycloak for authentication and authorization (OAuth2/OIDC).

## API Architecture
- **Backend**: Kotlin Spring Boot REST API on port 8081.
- **Frontend**: React TypeScript SPA on port 5173 (Vite dev server).
- **API Service Layer**: Centralized `adminApi.ts` handles all admin CRUD operations with typed responses.
- **Authentication**: All API calls use `fetchWithAuth` helper that automatically manages Keycloak tokens and handles 401 refreshes.
- **Endpoints**:
  - Vehicles: GET/POST `/api/vehicules`, PUT `/api/vehicules/{id}/etat`, DELETE `/api/vehicules/{id}`
  - Barracks: GET/POST/PUT/DELETE `/api/infrastructure/casernes` with `{id}` for specific operations
  - Firefighters: GET/POST/PUT/DELETE `/api/utilisateurs` with `{id}` for specific operations
- **Data Mapping**: API responses use camelCase (Kotlin), frontend uses snake_case for some fields, service layer handles conversion.

## Tooling Constraints
- No external libraries for core gameplay; only native browser APIs.
- Existing `client/` folder will host static assets, map image, and scripts.
- Optional future Node.js/TypeScript backend (scaffold present in `server/`).

## Data & Assets
- **Authentication System**: Basic credentials authentication using bcrypt (v5.1.1) for password hashing. User table includes username (UNIQUE), email (UNIQUE), password_hash, and created_at timestamp.
- **Authentication Dependencies**: bcrypt for password hashing, express-session for session management, @types/bcrypt for TypeScript support. Sessions stored in MemoryStore with httpOnly cookies and 24-hour expiry.
- **Authentication Flow**: Users register via POST `/auth/register` with username/email/password → server hashes password with bcrypt → stores user in database → creates session. Login via POST `/auth/login` compares password with hash → creates session on success.
- Authentication UI integrated via `auth.css` with login/register forms styled in NIRD purple/pink gradient branding.
- Authentication JavaScript in `client/src/lib/auth.js` handles form submissions, API calls with credentials: 'include', and UI updates based on auth status.
- Map background provided as PNG.
- JSON files define map objects, NPCs, and static CVE metadata.
- NPC dialogue and rewards are stored in `client/src/game/data/npcs.json` and fetched alongside the world data.
- Terrain tiles (`grass.webp`, `dirt.webp`, `water.webp`) live under `client/src/game/sprites/` and tile across map regions for rivers and paths.
- Additional terrain sprites (`wood.webp`, `stone.webp`, `tall-grass.webp`, `tall-grass-shadow.webp`) share the same directory for rendering obstacles and vegetation.
- NPC portraits reside in `client/src/game/sprites/npcs/` (1–5.svg) and map 1:1 to the ledger for in-world rendering.
- The player avatar now loads from `client/src/game/sprites/player.webp` with a procedural circle fallback until the asset is ready.
- Player, mob, and item sprites to be stored in `client/src/game/assets/` (planned).
- Runtime CVE data retrieved from REST endpoints (`/cves/random?quantity=15`, `/cves/<id>`), requiring a compatible backend service or proxy during development.
- Initial mob seeding reuses `/cve/random` to deploy a starter set of threats without user interaction.
- Bitmap-to-map tooling: `tools/world_from_image.py` (requires Pillow) converts color-coded concept art into structured `world.json` objects.
- NPC metadata (dialogue, rewards, tile footprints) lives in `client/src/game/data/npcs.json`, allowing world regeneration to remain stateless.

## Build & Deployment
- **CI/CD Pipeline (GitLab CI)**: Three-stage pipeline runs on every commit to any branch:
  - **Test Stage**: Runs Gradle tests for API (JUnit reports), npm lint + TypeScript type-check for client
  - **Build Stage**: Builds and pushes Docker images to container registry with dual tagging (commit SHA + branch name)
  - **Deploy Stage**: Only runs on main branch, deploys to VPS using docker-compose with rsync for config files
- Static client served via simple HTTP server or GitHub Pages during demo.
- Backend services (if implemented) hosted separately; API contract must respect provided schema.
- Root `index.html` now operates as a landing page that links to `game/index.html`, which hosts the playable canvas experience.

## Open Questions
- Should sessions be persisted to database instead of MemoryStore for production scalability?
- Should we implement password reset/recovery functionality?
- Should we add email verification for new user registrations?
- Should we implement role-based access control (RBAC) for future admin features?
- User progress linking: ensure User table primary key properly links to game progress (inventory via Stuff, fights via Fight, CVE encounters).
- Source of CVE data beyond local JSON (API integration TBD).
- Latency and caching strategy for CVE API calls to avoid stalling the spawn workflow.
