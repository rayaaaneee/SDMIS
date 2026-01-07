# Progress Log

## Status Summary (2025-12-04)

### Latest Updates (2026-01-07)

- **Keycloak signup page CSS completely fixed**: Resolved CSS conflicts and properly implemented two-column registration layout. Fixed issues: removed duplicate CSS rules, added !important flags to override login.css defaults, increased container from 900px to 1000px for better spacing, proper card elevation shadow (matches Material UI elevation 8), fixed button height to 56px (matches login button), improved hover transform to translateY(-2px), added title styling (2rem font-size), consolidated all registration CSS into single section. Registration page now displays properly with side-by-side columns, centered layout, no scrolling issues, and consistent Material UI design with login page.
- **Keycloak signup page redesigned**: Improved registration page UI with proper two-column layout, better centering, and enhanced button styling. Features: 900px max-width container (properly centered), 32px gap between columns (left: firstName/lastName/email, right: username/password/passwordConfirm), 48px padding in card, responsive breakpoint at 992px (stacks to single column on tablets/mobile), Material UI gradient button (linear-gradient from #3b82f6 to #2563eb), elevated hover effects with transform, back-to-login link with arrow icon (←), proper viewport padding to eliminate scrolling issues. Registration form now matches signin page quality with modern Material UI design patterns.
- **Modernized signin page with Material UI**: Complete redesign of /auth/signin using Material UI components for consistency with rest of app. Features: gradient background with primary theme colors, Card elevation 8 with rounded corners, blue header with SDMIS branding, icon-adorned buttons (LoginIcon, LogoutIcon), user info displayed in outlined Card with icons (BadgeIcon, EmailIcon, PersonIcon), Divider with Chip label, responsive Container maxWidth="sm", pink logout button matching navbar (#ec4899). Removed all inline styles. Typography variants: h3 for title, h5 for section headers, body1/body2 for text, caption for hints.
- **Fixed /auth/debug authentication requirement**: Corrected security vulnerability where debug page was accessible without login in dev mode. Added explicit early check in app.tsx useEffect: `if (isDebugPage && !isAuthenticated)` redirect to signin. Debug page now always requires authentication, menu still shows when authenticated in dev.
- **Profile and Admin pages separated**: Split account.tsx into two distinct components:
  - **profile.tsx** (`/profile`): User profile with personal info editing and security settings
  - **admin.tsx** (`/admin`): Administration panel with three forms (vehicles, barracks, firefighters)
  Updated router.tsx with two routes and navbar.tsx with separate menu items. Icon AdminPanelSettings used for admin menu.
- **Admin forms added to account page**: Created three administration forms in the Admin tab:
  - **Vehicle form**: disponibilite, statut, type fields
  - **Barracks form**: nom, capacite_parking, latitude, longitude fields
  - **Firefighter form**: name (prénom), surname (nom), barrack fields
  All forms use MUI components (TextField, Button, Card, Stack) with proper validation. Not connected to backend yet (console.log + alert feedback).
- **Menu visibility on /auth/debug fixed**: Updated app.tsx to display navbar on `/auth/debug` page when in development mode. The conditional logic now checks `shouldShowMenu = isAuthenticated && (!isAuthRoute || (isDebugPage && isDevelopment))`, allowing developers to navigate from the debug page. Also fixed the redirect logic with exception `!(isDebugPage && isDevelopment)` to prevent authenticated users from being redirected away from debug page in development mode.
- **Keycloak registration page styling**: Added MUI Link styling to "Back to login" link on registration page (color #3b82f6, font-weight 500, hover effects) for visual consistency with login page.

### Previous Updates

- 2026-01-06: Simulator now loads casernes from `/api/infrastructure/casernes` and draws them on the map using DB coordinates (with labels when zoomed), falling back to default Lyon points if the API returns none.

- 2026-01-06: Simulator now loads casernes from `/api/infrastructure/casernes` and draws them on the map using DB coordinates (with labels when zoomed), falling back to default Lyon points if the API returns none.

- Player navigation now honors a 20px tile grid across the 1000×1000 map with BFS pathfinding and camera clamping.
- Live CVE data populates the sticky search panel, enabling deployments that spawn mobs onto vacant tiles.
- NPC proximity now surfaces dialogue overlays and grants unique items driven by the new `npcs.json` ledger.
- Terrain rendering now uses grass/dirt/water sprites to draw paths and rivers based on `world.json` segments.
- The gameplay view runs inside `game/index.html` with a responsive full-viewport canvas, while the root page acts as the landing screen.
- CVE mobs now appear using the `tall-grass-shadow` sprite, complementing newly placed tall grass patches and five sprite-based NPCs.
- The React CVE intelligence client gained a Threat Overview tab plus supporting analytics components, and the latest Vite production build (client/cve-client) succeeds post-integration.
- Deep linking between the Threat Overview analytics and the Lookup tab now routes entirely inside the SPA, auto-prefilling the selected CVE ID and triggering the lookup flow.
- Threat Overview analytics now mine the affected components (CPEs) from each CVE to surface the most impacted products/services alongside CVSS, EPSS, and trends.
- Affected-component entries in the lookup cards now navigate directly into the Threat Overview with the vendor/product keyword prefilled, so analysts can jump from a specific CVE to macro trends instantly.
- Improved the CPE keyword extraction so underscores and escape codes are converted to readable vendor/product names, ensuring the linked Threat Overview queries succeed (e.g., "microsoft sharepoint server").
- Traduit l’intégralité du client CVE (navigation, formulaires, cartes, analytics) en français afin d’aligner l’expérience avec le reste du projet.
- Re-thémé le client CVE pour reprendre les codes visuels clairs du site principal (fond blanc, fonte Poppins, accents violet/rose/bleu) et éliminer l’ancienne ambiance sombre.
- Re-thémé le client CVE pour reprendre les codes visuels clairs du site principal (fond blanc, fonte Poppins, accents violet/rose/bleu) et éliminer l’ancienne ambiance sombre.
- La section « Vue d'ensemble » du client CVE affiche désormais quatre mini-cartes alignées pour rappeler instantanément volume, CVSS, EPSS et KEV.
- Modernisé l’onglet « Threat Overview » avec une carte héro dégradée, des panneaux arrondis et des classes 100% Tailwind pour harmoniser l’interface sans dépendre de variables CSS globales.
- Finalisé le padding symétrique des `MetricCard` (px responsive) pour garantir un retrait cohérent des titres/valeurs sur toutes les variantes.
- Aligné toutes les cartes du client CVE (statistiques, survols, fiches) sur un même design arrondi avec marges accrues, et ajouté des marges latérales globales pour éviter tout débordement du contenu.
- Factorisé les cartes « Vue d'ensemble » et statistiques autour d’un composant `MetricCard` unique (titre / valeur / unité) pour uniformiser la Threat Overview.
- Converti les cartes « Sévérité / Moyennes » et statistiques volume/CWE en rangées flex-wrap pour garder une présentation horizontale homogène.
- Empêché les panneaux « Top CVSS / Top EPSS » de dépasser la largeur de page en ajoutant des contraintes `min-w-0`, `break-all` et `line-clamp` sur les listes.
- Ajouté un padding horizontal responsive (px-2/4/6) autour du conteneur du rapport de vulnérabilité pour garantir des marges à gauche/droite sur toutes les sections.
- The game route now stretches the canvas across the full viewport height with the interface anchored as a right-hand column.
- Added a Python utility (`tools/world_from_image.py`) to convert color-coded bitmaps into tiled object entries for `world.json`.
- NPC sprites are back on the expanded `world.json` map, rendering around the central spawn area.
- A handful of random CVE mobs are seeded automatically on load using the `/cve/random` backend endpoint.
- The CVE panel is now scrollable within the sidebar so the interface stays within the viewport.
- Mob spawning now skips water and dirt tiles to avoid deploying threats on impassable terrain.
- Wood and stone terrain types now load dedicated sprites and appear in generated maps.
- Player rendering now uses a dedicated sprite with graceful fallback during loading.
- NPC placements are generated from `npcs.json` so map regeneration no longer removes characters.
- NPC sprites were resized to single-tile footprints so they match the player scale.
- Pokemon-style fights now trigger on mob collisions, showing a dedicated overlay that supports attacks, item usage with unique effects, and retreat attempts driven by the player's inventory.
- Fight overlay now carries explicit meter labels and action hints so players see how Attack, Items, and Retreat map to the Threat/Operative bars.
- Inventory and NPC rewards now use the NIRD-aligned item kit (PrimTux USB, Linux NIRD USB, Tchap Pass, ToolBox, Reconditioning skills, Formation NIRD) with bespoke combat bonuses.
- Fight item effects were pared back so each tool either heals the operative or inflicts flat damage, keeping the combat loop approachable.
- Player speed is now exposed on the shared state to make movement-related systems easier to tune.
- CVE cards and the fight overlay now surface imagery, severity badges, CVSS/exploitability scores, and advisory links drawn from the normalized backend payload.

## Completed

### Authentication Architecture (Basic Credentials)
- **Migrated from GitHub OAuth/Keycloak to basic credentials**: Removed all OAuth infrastructure and implemented username/password authentication.
- **Password security with bcrypt**: Implemented bcrypt (v5.1.1) with 10 salt rounds for secure password hashing and verification.
- **Session-based authentication**: Backend stores user info (id, username, email) in Express sessions with httpOnly cookie configuration.
- **Updated User table schema**: Changed from simple 'name' field to username (UNIQUE), email (UNIQUE), password_hash, and created_at timestamp.
- **Four-endpoint auth API**:
  - `POST /auth/register` - Create new user account with username, email, password (hashes password, stores in DB, creates session)
  - `POST /auth/login` - Authenticate user with username/email and password (compares hash, creates session on success)
  - `POST /auth/logout` - Destroy session and clear authentication state
  - `GET /auth/status` - Returns current authentication status from session
- **Frontend auth module** (`client/src/lib/auth.js`): Handles login/register form submissions, API calls with credentials: 'include', UI updates based on auth status.
- **Authentication UI (2025-12-05)**: Created dual login/signup forms in signin section with side-by-side responsive layout. Login form includes Remember Me checkbox that saves username to localStorage. Forms include validation (password confirmation, username pattern, email format), autocomplete attributes, and French-localized labels/messages. Authenticated state shows user info card with username, email, and buttons for game access and logout.
- **User controller security**: Updated to exclude password_hash from GET responses, redirects POST /user to /auth/register endpoint.
- **Removed Keycloak infrastructure**: Deleted keycloak.json, setup-github-oauth.sh, setup-keycloak.sh, KEYCLOAK_DOCKER_GITHUB_SETUP.md, README-KEYCLOAK.md, and keycloak/ directory.
- **Updated dependencies**: Removed keycloak-connect and @types/keycloak-connect, added bcrypt and @types/bcrypt to package.json.
- **Updated CORS configuration**: Removed KEYCLOAK_PORT from allowed origins in main.ts, now only allows CLIENT_PORT.
- **Removed KEYCLOAK_PORT from .env**: Simplified environment configuration by removing unused Keycloak port variable.
- Authentication integrated with existing multi-section page flow using section visibility toggling via base-website.js.
- Documented project brief, product context, architecture patterns, tech stack, and active focus areas.
- Removed inline navigation handlers and wired dataset-driven listeners in `client/src/index.html` and `client/src/lib/base-website.js` so the CSP-friendly layout no longer relies on inline scripts.
- Created client folder structure with dedicated modules for data loading, rendering, systems, and UI.
- Implemented canvas bootstrap, tile-based movement with BFS pathfinding, camera tracking, and inventory UI fed by game state.
- Populated `world.json` with blocking metadata, terrain segments (paths, rivers), and grid parameters to validate object rendering and collision logic.
- Added CVE service integration, sticky search panel, and mob spawning pipeline tied to `/cves/random` and `/cves/<id>`.
- Introduced NPC data loading, proximity detection (≤2 tiles), dialogue overlay UI, and one-time reward distribution feeding the inventory panel.
- Split the client entry points into a home landing page and a dedicated game page hosting the canvas, CVE panel, and inventory UI.
- Added tall-grass scenery and sprite-driven NPC placements, with mob rendering updated to use the tall grass asset plus a drop-shadow highlight.
- Built a color-to-object conversion script so artists can paint maps and export aligned world metadata.
- Restructured the game layout to a full-viewport canvas paired with a sticky sidebar for CVE and inventory panels.
- Repopulated the map with NPC world objects tied to their sprite identifiers.
- Seeded random CVE mobs during the initial fetch so the map is active even before player actions.
- Relaxed the client CSP in `client/nginx.conf`, adding `connect-src https://api.skulls-dev.com` so the landing page can hit the production API without violating `default-src 'self'`.
- Extended the API CORS policy so the configured client origin plus `https://skulls-dev.com`/`https://api.skulls-dev.com` are allowed, preventing the production site from tripping CORS rejections when calling `/random`.
- Updated the client Dockerfile with a multi-stage build that compiles the new React CVE client and layers the artifact into `src/cve` for the nginx image.
- Added nginx rewrites so `/cve` redirects to `/cve/` and any `/cve/*` request falls back to `/cve/index.html`, ensuring the React SPA boots even when the user omits the trailing slash.
- Removed the `Strict-Transport-Security` header from the HTTP server block so local `http://localhost:8080/cve` requests are no longer forced into HTTPS by browser HSTS caches.
- Fixed sprite and data module paths in `game/` so fetches now target `/game/sprites/...` and `/game/data/...` instead of a double `game` prefix.
- Fixed `game/index.html` to import `main.js` from the correct relative path so module loads without a 404/html MIME response.
- Updated `docker-compose.prod.yml` to add the server API container (image `ghcr.io/skullsdev-ndi2025/ndli2025/server:sha-04ad08c`) alongside the client service so both are deployed by the stack.
- Added the `server-data` named volume in `docker-compose.prod.yml` so the API container stores its SQLite database persistently across deployments.
- Implemented the fight overlay UI with health meters, combat log, and inventory-driven actions, plus gating on input while encounters are active.
- Reworked fight item effects to match the new NIRD toolset, limiting each to straightforward heal or damage outcomes for clarity.
- Normalized CVE data across initial fetches and ensured mobs refetch full records by ID before spawning so the UI can display severity, scoring, imagery, and advisory links consistently.
- Upgraded CVE panel and fight overlay UI to render thumbnails, badges, and outbound links that contextualize each vulnerability.

## In Progress

- Integrating richer visuals (map PNG, sprites) and expanding gameplay systems (fight trigger, CVE inspection, persistence wiring).

## Blockers

- None.

## Upcoming

- Replace temporary map styling with final assets and animate CVE mobs.
- Connect inventory and fight logs to persistence once backend is available.
- Playtest the enriched CVE metadata presentation and simplified combat loop to tune pacing and readability.
- Replace temporary map styling with final assets and animate CVE mobs.
- Connect inventory and fight logs to persistence once backend is available.
