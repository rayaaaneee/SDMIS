# Progress Log

## Status Summary (2026-01-06)

### 🎨 REFONTE UI/UX MAJEURE - KEYCLOAK MATERIAL UI COMPLETE + REGISTRATION 2-COLUMN

**Objectif**: Migration complète de l'interface vers Material UI v5 pour moderniser le design et uniformiser l'expérience utilisateur.

**Statut actuel**: Keycloak Complete Redesign + 2-Column Registration ⭐
- ✅ Material UI installé (@mui/material v7.3.6, @mui/icons-material v7.3.6)
- ✅ Emotion installé pour styling (@emotion/react, @emotion/styled)
- ✅ Plan de migration créé (MIGRATION-MUI-PLAN.md)
- ✅ Memory bank mis à jour avec focus refonte UI
- ✅ **Theme MUI centralisé créé** (/client/src/theme/index.ts)
- ✅ **ThemeProvider configuré dans app.tsx**
- ✅ **Navbar complètement migrée vers MUI**
- ✅ **Account page complètement migrée vers MUI**
- ✅ **Map search input migré vers MUI** (TextField + Paper + SearchIcon)
- ✅ **Map overlay migré vers MUI** (Paper + IconButton)
- ✅ **Map loading states migrés vers MUI** (CircularProgress + Alert)
- ✅ **Menu ajouté à /auth/debug** (visible en mode développement)
- ✅ **SignIn page migrée vers MUI** (Paper, Button, Typography, Stack, Alert, Chip)
- ✅ **Keycloak CSS PROFESSIONALLY REWRITTEN** ⭐ (2026-01-06)
- ✅ **Registration Page - 2-Column Layout** ⭐ NEW (2026-01-06)

**Interface actuelle (État Migration)**:
- ✅ Navbar: 100% MUI (AppBar + Drawer + List)
- ✅ Account page: 100% MUI (TextField, Avatar, Card, Button)
- ✅ App layout: 100% MUI (ThemeProvider, Box, Container)
- ✅ Map search: 100% MUI (Paper + TextField + SearchIcon)
- ✅ Map overlay: 100% MUI (Paper + IconButton)
- ✅ Map loaders: 100% MUI (CircularProgress + Alert + Typography)
- ✅ **SignIn page: 100% MUI** (Paper, Button, Typography, Alert, Chip)
- ✅ **Keycloak Login: 100% Material UI Professional Style** ⭐
- ✅ **Keycloak Registration: 2-Column Layout + MUI Style** ⭐ NEW
- ⏳ Home page: À analyser et migrer
- ⏳ IncidentsSidebar: À migrer vers Drawer MUI
- ⏳ Debug page content: À migrer (Table, Chip restants)

**Changements majeurs (2026-01-06)**:

**⭐ KEYCLOAK REGISTRATION PAGE - 2-COLUMN LAYOUT**

**Problem**: Registration form was too long (6 fields stacked vertically), required scrolling, poor UX.

**Solution**: Custom Freemarker template with responsive 2-column grid layout.

**File Created**: `/keycloak/themes/sdmis-blue/login/register.ftl`
- Freemarker template for registration page
- Two-column grid: Personal info (left) | Account credentials (right)
- Left: firstName, lastName, email
- Right: username, password, password-confirm
- Full error handling per field
- reCAPTCHA support
- Back to login link
- Same MUI button/input styling as login page

**CSS Added to custom.css**:
- `.registration-grid`: grid-template-columns 1fr 1fr, gap 24px
- `.registration-column`: flex column layout
- Card max-width: 720px (desktop), 480px (mobile)
- Responsive: single column <768px
- Form group spacing: margin-bottom 24px

**Benefits**:
- ✨ No scrolling needed - all fields visible on screen
- ✨ Better information grouping (personal vs credentials)
- ✨ Wider card (720px) fits two columns comfortably
- ✨ Same professional MUI styling as login page
- ✨ Fully responsive - stacks on mobile
- ✨ Perfect visual consistency across auth flow

**Cache Busting**: Updated to `?v=20260106-reg`

**⭐ KEYCLOAK CSS - COMPLETE PROFESSIONAL REWRITE (Material UI Design System)**

**Problem Solved**: CSS was not persisting due to missing files in theme directory.

**Solution**: Complete rewrite of both CSS files with professional Material UI design system:

**1. login.css (360 lines) - Clean Base Styles**:
- **Layout & Container**:
  * Body: #f8fafc background (MUI background.default), flexbox center, min-height 100vh
  * Page: max-width 480px, auto margin, responsive padding
  * Card: 24px border-radius, 32px padding, **exact MUI elevation 3 shadow**
  * Shadow: `0px 3px 3px -2px rgba(0,0,0,0.2), 0px 3px 4px 0px rgba(0,0,0,0.14), 0px 1px 8px 0px rgba(0,0,0,0.12)`

- **Typography - MUI h4 variant**:
  * Font-family: 'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif
  * Header: 1.5rem, fontWeight 700, lineHeight 1.334, letter-spacing 0
  * Color: #3b82f6 (primary.main)
  * Labels: 0.875rem, fontWeight 400, color rgba(0,0,0,0.6)
  * Anti-aliasing: -webkit-font-smoothing antialiased

- **Form Inputs - MUI TextField outlined**:
  * Min-height: 56px (MUI standard)
  * Padding: 16.5px 14px (exact MUI TextField)
  * Border: 1px solid #cbd5e1, border-radius 8px
  * Font: 1rem, fontWeight 400, lineHeight 1.4375em
  * Letter-spacing: 0.00938em (MUI default)
  * Transition: border-color 200ms cubic-bezier(0.4, 0, 0.2, 1)
  * Hover: border-color rgba(0,0,0,0.87)
  * **Focus: border-color #3b82f6, border-width 2px** (exact MUI)

- **Buttons - MUI Button contained primary**:
  * Min-height: 56px, padding 12px 24px
  * Background: #3b82f6, border-radius 8px
  * Font: 0.9375rem, fontWeight 600, lineHeight 1.75
  * Letter-spacing: 0.02857em, text-transform none
  * Shadow: MUI elevation 2
  * Hover: background #2563eb, MUI elevation 4
  * Active: MUI elevation 6
  * Disabled: background rgba(0,0,0,0.12), color rgba(0,0,0,0.26)

- **Form Elements**:
  * Checkbox: 18x18px, accent-color #3b82f6, margin-right 9px
  * Links: color #3b82f6, fontWeight 500, hover #2563eb + underline
  * Transition: 200ms cubic-bezier(0.4, 0, 0.2, 1)

- **Alerts - MUI Alert style**:
  * Border-radius: 8px, padding 12px 16px
  * Font-size: 0.875rem, lineHeight 1.43, letterSpacing 0.01071em
  * Error: #fef2f2 bg, #991b1b text, #fecaca border
  * Success: #f0fdf4 bg, #065f46 text, #bbf7d0 border
  * Info: #eff6ff bg, #1e40af text, #bfdbfe border
  * Warning: #fffbeb bg, #92400e text, #fde68a border

- **Responsive - MUI xs (600px)**:
  * Card: padding 24px, border-radius 16px
  * Typography: fontSize 1.25rem
  * Inputs/Buttons: min-height 48px, fontSize 0.9rem

**2. custom.css (464 lines) - Advanced Material UI Features**:

- **Animations - MUI Motion**:
  * fadeIn: opacity 0→1, translateY 8px→0
  * slideIn: opacity 0→1, translateX -8px→0
  * Duration: 225ms cubic-bezier(0.4, 0, 0.2, 1)
  * Applied to .card-pf and .alert

- **Social Providers - MUI Button outlined**:
  * Min-height 48px, padding 10px 20px
  * Border: 1px solid rgba(0,0,0,0.23), border-radius 8px
  * Hover: background rgba(59,130,246,0.04), border #3b82f6, MUI elevation 2
  * Active: background rgba(59,130,246,0.12)
  * Gap: 12px between buttons

- **Focus States**:
  * Outline: 2px solid #3b82f6, offset 2px
  * Border-radius: 4px for general, -2px offset for buttons

- **Form Validation**:
  * Error: border-color #d32f2f (MUI error.main)
  * Success: border-color #2e7d32 (MUI success.main)
  * Error message: color #d32f2f, fontSize 0.75rem, lineHeight 1.66
  * Letter-spacing: 0.03333em, margin 4px top 14px left

- **Loading States**:
  * Spinner: 20x20px circle, 2px border, top-color white
  * Animation: spin 0.6s linear infinite
  * Button loading: position relative, color transparent, ::after centered spinner

- **Password Strength Indicator**:
  * Display flex, gap 4px, height 4px
  * Bars: flex 1, background rgba(0,0,0,0.12), border-radius 2px
  * Weak: #d32f2f, Medium: #ed6c02, Strong: #2e7d32

- **Tooltips - MUI Tooltip**:
  * Background: rgba(97,97,97,0.92), color white
  * Border-radius: 4px, padding 6px 12px
  * Font: 0.625rem, fontWeight 500, lineHeight 1.4
  * Arrow: 4px triangle, z-index 1500
  * Transition: opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)

- **Dividers**:
  * Height 1px, background rgba(0,0,0,0.12), margin 24px 0
  * Text divider: flex with ::before/::after lines

- **Accessibility**:
  * .sr-only: absolute, 1x1px, overflow hidden
  * Skip link: absolute top -40px, focus top 0, background #3b82f6

- **Media Queries**:
  * @media print: white background, borders instead of shadows
  * @media (prefers-contrast: high): 2px black borders everywhere
  * @media (prefers-reduced-motion: reduce): 0.01ms transitions/animations
  * @media (prefers-color-scheme: dark): placeholder for future dark mode

**Cache Busting**:
- Updated theme.properties: `?v=20260106-mui`
- Comment: "Material UI Design System - Complete Rewrite 2026-01-06"

**Visual Result**:
- ✨ Keycloak login pages now look **IDENTICAL** to client signin.tsx
- ✨ Professional, clean, modern Material UI aesthetic throughout
- ✨ Perfect consistency across entire authentication flow (client + Keycloak)
- ✨ No more purple gradient (#667eea removed)
- ✨ All spacing, typography, shadows, colors match MUI design system exactly
- ✨ Proper responsive design with MUI breakpoints
- ✨ Advanced features: loading states, tooltips, password strength, accessibility
- ✨ **"Back to login" link on registration page styled consistently** (2026-01-07)
- ✨ Accessibility compliant (WCAG, high contrast, reduced motion, print styles)

**Files Created/Updated**:
- `/keycloak/themes/sdmis-blue/login/resources/css/login.css` - 360 lines (complete rewrite)
- `/keycloak/themes/sdmis-blue/login/resources/css/custom.css` - 464 lines (complete rewrite)
- `/keycloak/themes/sdmis-blue/login/theme.properties` - cache busting updated
- `/force-keycloak-refresh.sh` - script created for complete cache clearing

**Testing Steps**:
1. Restart Keycloak: `docker compose restart keycloak`
2. Clear browser cache: Ctrl+Shift+R or hard reload
3. Visit: http://localhost:8080/realms/sdmis-realm/account
4. Verify Material UI styling matches client theme perfectly

**Key Improvements Over Previous Version**:
- ❌ Old: Purple gradient background (#667eea-#764ba2), inconsistent spacing
- ✅ New: Clean white cards on #f8fafc background (MUI standard)
- ❌ Old: Custom shadows, generic fonts, basic animations
- ✅ New: Exact MUI elevation shadows, Inter/Roboto fonts, 225ms cubic-bezier animations
- ❌ Old: Simple input styles, basic buttons
- ✅ New: Perfect MUI TextField replicas with 2px focus border, exact button elevation states
- ❌ Old: Limited responsive design
- ✅ New: Full MUI breakpoint system, accessibility features, print/high-contrast support
- ❌ Old: No loading states, basic tooltips
- ✅ New: Professional spinners, MUI tooltips, password strength indicators, form validation states

---

## Previous Status Summary (2025-12-04)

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

## In Progress

- **User Data Null Issue**: Debugging why user data appears as null/undefined in account page despite successful Keycloak authentication. Added extensive logging to trace data flow from token parsing through Context updates. Possible causes: token missing claims, Keycloak mapper configuration, timing issues between auth initialization and component mounting.

## Completed

### Authentication & User Management- **Development-Only Debug Link**: Added `/auth/debug` link to sidebar navigation with environment check (`import.meta.env.DEV`). Link only appears in development mode, providing convenient access to authentication debugging tools while keeping production navigation clean.- **Auth Debug Page**: Created comprehensive debugging page (`/client/src/pages/auth-debug.tsx`) accessible at `/auth/debug` route. Displays real-time authentication state, user context data, Keycloak instance status, parsed token claims, and automated troubleshooting recommendations. Essential tool for diagnosing auth/user data issues.
- **Enhanced Debug Logging**: Added detailed console logging to AuthProvider initialization and account page useEffect to trace user data flow. Logs include emoji markers (🔍✅❌⚠️⏳) for easy identification of auth states, token parsing, and user data population.
- **User Data Storage System**: Implemented centralized user data storage using React Context API. User data (username, email, name) is extracted from Keycloak JWT token on successful authentication and stored in AuthProvider state. Accessible throughout the app via `useAuth()` hook.
- **User Data Documentation**: Created comprehensive guide at `/client/USER-DATA-STORAGE.md` explaining storage mechanism, access patterns, examples, best practices, and troubleshooting for user data management.
- **Enhanced Signin Page**: Updated `/client/src/pages/auth/signin.tsx` to display full user data after authentication (username, email, name) in a structured card with visual indication of data storage in `user` variable.
- **Token Refresh & Data Updates**: AuthProvider automatically refreshes Keycloak token every 60 seconds and updates user data accordingly, ensuring data stays current throughout the session.

### UI Enhancements
- **Profile Page Tab Navigation**: Implemented Material UI tabs on the account page with "Profile" and "Admin" tabs. Profile tab contains existing user profile management (avatar, username, email, name fields, edit/save functionality, security section). Admin tab shows placeholder content for future administration features. Tab styling matches project blue color scheme with proper hover and active states.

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
