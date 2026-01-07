# Active Context

## Current Focus

- **Casernes on map**: Added display of all casernes from the database on the map component. Created a custom hook `useCasernes` to fetch casernes from `/api/infrastructure/casernes` endpoint and render them as markers at their database coordinates using the station icon. Each caserne marker displays the caserne name on hover.
- **Code review notes (2026-01-06)**: Duplicate `fetchWithAuth` helpers exist (`client/src/lib/api.ts` vs `client/src/lib/fetchWithAuth.ts`) with differing header/credentials behavior; converge on one. `auth-context.tsx` runs `initKeycloak` on every render because the effect lacks a dependency array. `useCasernes`/`useTeams` hardcode `http://localhost:8081`; consider env-driven base URL and abort on unmount to avoid state updates after teardown.
- Updated the landing NGINX CSP so `connect-src` also trusts `https://api.skulls-dev.com`, letting the client call the production API without a violation while keeping `default-src 'self'` for everything else.
- **Basic credentials authentication**: Removed all GitHub OAuth and Keycloak infrastructure in favor of simple username/password authentication.
- **Local dev environment via Docker Compose**: Converted the `client` service in `docker-compose.yml` to run a Vite dev server via a Node container (hot reload). The frontend is accessible at `http://localhost:5173` locally, while a temporary host mapping `http://localhost:3000` is supported for containerized nginx in production builds.
 - **Single-command dev stack**: Consolidated services into the root `docker-compose.yml` to bring up Postgres, pgAdmin, the Kotlin API, the Vite-based client, and Keycloak with a single `docker compose up --build`.
- **Keycloak**: Added `Dockerfile` in `keycloak` and updated `realm-export.json` to include redirect URIs for dev and containerized hosts (`http://localhost:5173/*`, `http://localhost:3000/*`). Keep in mind that if Keycloak already had the realm imported, you must re-import the realm or adjust redirect URIs in the admin UI.
 - **Keycloak persistence**: Added a named volume `keycloak_data` and optional Postgres-backed configuration to persist users and realm data across restarts in dev and production environments.
- **Web API (Python)**: Added a simple `Dockerfile` to support the webapi; runs via Flask in dev mode.
 - **Java/Kotlin API WebSocket**: Added Spring WebSocket/STOMP support in the Kotlin API. A `/ws` STOMP endpoint and an in-memory broker (`/topic`) were added, and the `IncidentController` broadcasts created incidents to `/topic/incidents` using `SimpMessagingTemplate`.
- **Rebuild guidance**: For code changes in the frontend, run `npm run dev` locally or `docker compose up client` for containerized dev. For containerized builds (nginx prod), run `docker compose build client` followed by `docker compose up client`.
 - **TypeScript note**: The project uses TypeScript in the frontend; `@stomp/stompjs` may lack type definitions, so an ambient declaration or a typed wrapper may be used until proper typings are available.


- Implemented bcrypt password hashing with 10 salt rounds for secure password storage in User table.
- Four-endpoint auth API: POST `/auth/register` (create account), POST `/auth/login` (authenticate), POST `/auth/logout` (destroy session), GET `/auth/status` (check auth state).
- Updated User table schema: username (UNIQUE), email (UNIQUE), password_hash, created_at replacing old name-only schema.
- Removed keycloak-connect, keycloak.json, setup scripts, and related documentation files.
- Extended the API CORS config to accept the configured client origin plus `https://skulls-dev.com` and `https://api.skulls-dev.com`, ensuring production clients can call `/random` without header rejections.
- **French localization**: All auth UI messages, labels, and feedback in French for consistency with NIRD branding.
- Locked the world grid to 20px tiles (50×50) and adjusted `world.json` metadata with blocking flags to support pathfinding.
- Implemented BFS pathfinding for click-to-move so the player advances tile-by-tile while honoring impassable objects.
- Added a sticky CVE panel that fetches `/cves/random?quantity=15`, normalizes identifiers, and spawns selected CVEs through `/cves/<id>`.
- Introduced mob spawning logic that finds open tiles and renders mobs between the map and player layers.
- Created `npcs.json` to drive dialogue flavor and distinct item rewards, plus an overlay that surfaces text when the player is within two tiles of an NPC.
- Replaced placeholder fills with sprite-based terrain, carving rivers (water tiles) and dirt paths based on `world.json` segments.
 - **Frontend STOMP integration**: The Vite frontend connects via SockJS+STOMP to `/ws` and subscribes to `/topic/incidents`. Incoming incident messages are rendered as markers on the map for real-time updates.
- Split the UI into a home landing page and a dedicated game page with a responsive viewport fed by the zoomed camera.
- Added five sprite-driven NPCs plus tall-grass zones, with mobs rendering via the `tall-grass-shadow` sprite to blend with the environment.
- Built a Threat Overview tab inside the React CVE client that aggregates CVSS/EPSS metrics, highlights KEV records, and displays a trend chart for the selected keyword/date range.
- Wired Threat Overview "Top CVE" rows to navigate back into the Lookup tab with the CVE prefilled so users stay inside the SPA (HashRouter query string handoff).
- Enriched the Threat Overview with analytics over affected components (top impacted CPEs) pulled directly from CVE configurations.
- Added bidirectional navigation: affected components inside `CveCard` now link into the Threat Overview tab with the vendor/product prefilled, auto-triggering the analysis via query parameters.
- Normalized CPE-derived keywords (underscores → spaces, escaped tokens) so Threat Overview searches triggered from component links actually return NVD data.
- Localised the React CVE client UI (nav, lookup form, cards, analytics headings) en français pour correspondre aux attentes des jurys francophones.
- Ajusté la charte graphique du client CVE pour correspondre aux gabarits blancs/épurés du site principal : fonte Poppins, cartes blanches bordées de violet et accents pastel (violet, rose, bleu) sur boutons et graphiques.
- Ajouté quatre mini-cartes alignées en flex-row dans la section « Vue d'ensemble » du client CVE pour mettre en avant volume, CVSS, EPSS et KEV directement sous les filtres.
- Augmenté les marges internes/arrondis des cartes (mini-analytics + fiches CVE), harmonisé le style des cartes moyennes avec les highlights et ajouté des marges latérales globales pour que le contenu respire dans la charte claire.
- Isolé un composant de carte métrique réutilisable pour la Threat Overview afin d’imposer partout le triptyque titre/valeur/unité et des arrondis cohérents.
- Réorganisé les cartes « Sévérité / Moyennes » en deuxième rangée flex pour conserver l’alignement horizontal avec les highlights.
- Renforcé les listes « Top CVSS / EPSS » avec `min-w-0`, `break-all`, et `line-clamp` pour éviter tout débordement horizontal sur petits écrans.
- Ajouté des marges latérales (px-2/4/6) au conteneur du rapport de vulnérabilité (page Recherche) pour que toutes les sections gardent un espace uniforme sur les côtés.
- Refondu l’onglet Threat Overview avec une mise en page aérée (containers arrondis, dégradés pastel) et des classes Tailwind natives afin d’éliminer les références aux variables CSS personnalisées.
- Ajusté les `MetricCard` avec un padding symétrique (px-variant) afin que tous les paragraphes internes soient décalés de manière cohérente, quel que soit le type de carte.
- Authored a Python conversion script so hand-painted bitmap maps can be translated into `world.json` objects on demand.
- Reworked the game layout so the canvas expands to the full viewport and resizes with the window while the interface column docks on the right.
- Restored NPC placements on the expanded world map and surfaced them through the sprite renderer.
- Seeded a handful of random CVE mobs on load using the `/cve/random` endpoint so the field starts active.
- Wrapped the CVE panel in a scrollable container to keep the interface within the sidebar viewport.
- Tagged water and dirt tiles as non-spawnable so random mobs only appear on traversable terrain.
- Registered new wood and stone terrain sprites (plus palette defaults) so freshly painted maps render the added assets.
- Swapped the player avatar from a vector circle to a dedicated sprite while retaining the fallback during load failures.
- Sourced NPC placement rectangles directly from `npcs.json` so regenerated world maps keep their positions.
- Normalized NPC footprints to a single tile so their sprites match the player's scale.

## Next Steps

1. ✅ **Completed**: Migrated from GitHub OAuth/Keycloak to basic credentials authentication.
2. ✅ **Completed**: Install bcrypt dependency and recreate database with new User schema.
3. ✅ **Completed**: Create login/register UI forms with Remember Me functionality.
4. Test registration flow in browser: Fill signup form with username, email, password.
5. Test login flow in browser: Fill login form, test Remember Me checkbox persistence.
6. Test authenticated state: Verify user info display and logout functionality.
7. Add `requireAuth` middleware to protected routes (user endpoints, cve endpoints that need auth).
8. Consider adding password reset/recovery functionality.
9. Evaluate whether to add email verification for new registrations.
10. Swap the placeholder map fill for the production PNG and verify tile-to-pixel alignment.
11. Detect player tile collisions with mobs to trigger the fight placeholder and log encounters.
12. Surface CVE metadata in an inspection panel (or hover) to contextualize spawned mobs.
13. Add persistence shims for inventory and fight records once backend endpoints are defined.
14. Explore lightweight NPC quest states so repeat visits can branch dialogue beyond the initial reward.

## Considerations

- **Port allocation**: Backend (3000), Frontend (5500). Frontend communicates with backend API at localhost:3000.
- **Session security**: Currently using MemoryStore (dev only); production needs Redis/PostgreSQL session store with secure, httpOnly, sameSite cookies.
- **Password security**: Bcrypt with 10 salt rounds provides adequate security for password hashing. Consider increasing for high-security production deployments.
- **CORS**: Backend configured with `credentials: true` and CLIENT_PORT origin to allow session cookies cross-origin.
- **Database constraints**: UNIQUE constraints on username and email prevent duplicate accounts. Registration endpoint returns 409 Conflict if username/email already exists.
- **User validation**: Consider adding email format validation, password strength requirements (min length, complexity), and username format rules.
- **Session expiry**: Current session cookie maxAge is 24 hours. Remember Me feature implemented client-side (saves username to localStorage, not session duration).
- Mobs currently avoid occupied tiles but do not yet block pathfinding; evaluate whether they should become temporary obstacles.
- CVE API latency or downtime will stall spawning; consider caching the initial batch client-side as fallback data.
- Escaping a fight currently dismisses the mob; decide whether mobs should persist or reposition to maintain pressure.
- Combat balance now hinges on the new item kit; track playtest feedback to avoid overpowered combos (e.g., ToolBox + Formation stack).
- Additional metadata (images/links) depends on backend quality; handle missing assets gracefully to avoid breaking the panel or fight overlay.
- The steeper HP curve can make critical CVEs lengthy fights; monitor playtest feedback to ensure encounters stay fair without additional player tools.
- Dynamic mob population controls rely on available CVE data and open tiles; surface messaging if the sandbox cannot meet the requested headcount.
- Tall-grass-only spawning limits available deployment slots; communicate failures clearly when patches are saturated or absent on custom maps.
- Tile quantization requires assets (PNG, sprites) to snap cleanly to the 20px grid to prevent visual jitter.
- NPC rewards are one-time per identifier; future design should clarify whether they reset per session or persist across saves.
