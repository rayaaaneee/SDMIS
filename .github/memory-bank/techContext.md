# Tech Context

# Tech Context

## 🎨 UI Framework & Design System

### Material UI (MUI) - Framework Principal
- **Version**: @mui/material v7.3.6, @mui/icons-material v7.3.6
- **Styling Engine**: Emotion (@emotion/react, @emotion/styled) pour CSS-in-JS
- **État**: Installé mais sous-utilisé (seulement Tabs/Tab/Box sur account page)
- **Objectif**: Framework UI principal pour toute l'interface

### Migration UI en Cours
- **De**: Tailwind CSS + CSS custom (legacy)
- **Vers**: 100% Material UI avec ThemeProvider
- **Approche**: Migration progressive composant par composant
- **Priorité**: Navbar → Account → Auth → Forms → Layout

### CSS Legacy (À Supprimer)
- `/client/src/assets/css/maps.css` - Styling carte (à migrer MUI)
- `/client/src/assets/css/styles.css` - Styles globaux custom (à migrer MUI)
- Classes Tailwind utilisées partout (flex, gap, text-*, bg-*, etc.) - à remplacer par sx prop MUI

### Design System Cible
- **Palette**: 
  - Primary: Bleu (#3b82f6)
  - Secondary: À définir
  - Error, Warning, Info, Success: Palette MUI standard
- **Typography**: Scale harmonieuse à définir (h1-h6, body, caption)
- **Spacing**: Système basé sur 8px (theme.spacing)
- **Breakpoints**: xs, sm, md, lg, xl (MUI defaults)
- **Style**: Material Design 3, sobre, professionnel

---

## Languages & Frameworks
- HTML5 for structure and canvas element.
- CSS for layout, sticky CVE panel, and retro-styled UI.
- Vanilla JavaScript modules for game logic and state.
- **React/TypeScript Frontend**: Client uses React 19, TypeScript, Vite for the main application.
- **Material UI (MUI)**: Google's Material UI library (@mui/material v7.3.6, @mui/icons-material v7.3.6) used for UI components like tabs, buttons, and icons. Integrated with Emotion for styling (@emotion/react, @emotion/styled).

## Tooling Constraints
- No external libraries for core gameplay; only native browser APIs.
- Existing `client/` folder will host static assets, map image, and scripts.
- Optional future Node.js/TypeScript backend (scaffold present in `server/`).

## Tooling & Development
- **Environment Variables**: Vite provides environment variables via `import.meta.env`. Common checks: `import.meta.env.DEV` (boolean, true in dev), `import.meta.env.PROD` (boolean, true in production), `import.meta.env.MODE` (string, 'development' or 'production'). Used for conditional feature rendering (e.g., debug tools only in development).
- **Authentication Debugging Tools**: Debug page at `/auth/debug` provides real-time visibility into authentication state, user context, Keycloak token parsing, and automated issue detection. Essential for troubleshooting user data null/undefined issues. Console logging enhanced with emoji markers for visual identification of auth events. Debug link conditionally shown in navbar only during development.

## Data & Assets
- **User Data Management**: User authentication data stored in React Context (AuthProvider) after successful Keycloak authentication. Data includes username, email, and name extracted from JWT token. Accessible via `useAuth()` hook throughout application. Data persists in memory during session and is automatically refreshed with token renewal.
- **User Data Documentation**: Comprehensive guide at `/client/USER-DATA-STORAGE.md` covers storage mechanisms, access patterns, type definitions, examples, and best practices.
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
