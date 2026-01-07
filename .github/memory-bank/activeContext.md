# Active Context

## Current Focus

<<<<<<< HEAD
<<<<<<< HEAD
- **Casernes on map**: Added display of all casernes from the database on the map component. Created a custom hook `useCasernes` to fetch casernes from `/api/infrastructure/casernes` endpoint and render them as markers at their database coordinates using the station icon. Each caserne marker displays the caserne name on hover.
- **Code review notes (2026-01-06)**: Duplicate `fetchWithAuth` helpers exist (`client/src/lib/api.ts` vs `client/src/lib/fetchWithAuth.ts`) with differing header/credentials behavior; converge on one. `auth-context.tsx` runs `initKeycloak` on every render because the effect lacks a dependency array. `useCasernes`/`useTeams` hardcode `http://localhost:8081`; consider env-driven base URL and abort on unmount to avoid state updates after teardown.
=======
🎨 **REFONTE UI/UX MAJEURE** - Keycloak Material UI Complete + Registration Page ✅

### Statut Actuel

**Keycloak Complete Redesign - Material UI + 2-Column Registration** (2026-01-06):
- ✅ Theme MUI centralisé créé et configuré
- ✅ ThemeProvider intégré dans app.tsx
- ✅ Navbar 100% migrée vers AppBar + Drawer MUI
- ✅ Account page 100% migrée vers MUI
- ✅ Layout principal migré (Box, Container, Stack)
- ✅ **Map search input migré vers MUI** (TextField + Paper + SearchIcon)
- ✅ **Map loading states migrés vers MUI** (CircularProgress + Alert + Typography)
- ✅ **Menu ajouté à /auth/debug en mode développement**
- ✅ **SignIn page migrée vers MUI** (Paper, Button, Typography, Alert, Chip)
- ✅ **CSS Keycloak COMPLÈTEMENT REFAIT EN MATERIAL UI** ⭐
- ✅ **Registration Page - 2-Column Layout** ⭐ NOUVEAU (2026-01-06)
- ✅ **Problème PostgreSQL Keycloak résolu** - Script d'init créé
- ✅ ~80+ classes Tailwind supprimées (66 + map search + signin)
- ✅ Documentation créée (PHASE1-2-COMPLETE.md, MIGRATION-MUI-PLAN.md)

**Serveur dev actif**: Port 5174 (localhost:5174)
**Keycloak**: Port 8080 (localhost:8080)
**API**: Port 8081 (localhost:8081)

### Accomplissements Détaillés

**1. Theme MUI** (`/client/src/theme/index.ts`)
- Palette complète (primary: #3b82f6, secondary: #8b5cf6)
- Typography scale (Inter font, h1-h6)
- Spacing system (8px base)
- Breakpoints (xs, sm, md, lg, xl)
- Composants stylisés (Button, TextField, Paper, Card, etc.)

**2. App Layout** (`/client/src/app.tsx`)
- ThemeProvider wrapper
- CssBaseline pour reset CSS
- Loading screen MUI (CircularProgress)
- Layout flex migré vers Box
- **Logic pour afficher menu sur /auth/debug en dev** (shouldShowMenu variable)

**3. Navbar** (`/client/src/components/navbar.tsx`)
- AppBar + Drawer responsive
- Permanent drawer (desktop), temporary (mobile)
- ListItem avec active state
- Icons MUI (Home, Account, Debug, Logout)
- 0% Tailwind

**4. Account Page** (`/client/src/pages/account.tsx`)
- Container, Box, Stack layouts
- TextField, Avatar, Button MUI
- Card/CardContent pour sections
- Icons (Edit, Save, Cancel, Lock, Security)
- CircularProgress, Alert pour states
- 0% Tailwind

**5. Map Component** (`/client/src/components/map.tsx`)
- **Search input migré**: Paper + TextField + InputAdornment + SearchIcon
- **Overlay migré**: Paper + IconButton (close)
- **Loading states migrés**: CircularProgress + Typography + Alert MUI
- Responsive width: `{ xs: '90%', sm: 350 }`
- 0% Tailwind sur search/overlay/loaders

**6. Auth Pages**

**SignIn Page** (`/client/src/pages/auth/signin.tsx`):
- **100% MUI complètement refait**
- Composants: Paper elevation={3}, Typography (h4, body1, body2), Button (contained/outlined), Box, Stack, Alert, Chip
- Background: `bgcolor: 'background.default'` (#f8fafc)
- Paper: borderRadius 3 (24px), padding 4 (32px), maxWidth 480px
- Button login: variant="contained" color="primary" avec LoginIcon
- Button logout: variant="outlined" color="error" avec LogoutIcon
- User data display: Paper nested avec bgcolor background.default
- Alert info avec Chip monospace pour variable "user"
- 0% inline styles, 100% sx props MUI

**7. Keycloak Theme CSS - ⭐ COMPLETE MATERIAL UI REDESIGN** (2026-01-06)

**PROFESSIONAL REWRITE - 100% Material UI Design System**

`/keycloak/themes/sdmis-blue/login/resources/css/login.css` (360 lines):
- **✨ CLEAN, PROFESSIONAL BASE STYLES**
- **PERFECT ALIGNMENT WITH CLIENT THEME**:
  * Background: #f8fafc (theme.background.default)
  * Font Family: 'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif
  * Font smoothing: -webkit-font-smoothing antialiased
  * Primary color: #3b82f6 (theme.palette.primary.main)
  * Secondary: #2563eb (theme.palette.primary.dark for hover)
  
**Layout & Container**:
- Body: flexbox center alignment, min-height 100vh
- Page: max-width 480px, auto margin, 1rem horizontal padding
- Card: 24px border-radius, 32px padding, MUI elevation 3 shadow
- Shadow: `0px 3px 3px -2px rgba(0,0,0,0.2), 0px 3px 4px 0px rgba(0,0,0,0.14), 0px 1px 8px 0px rgba(0,0,0,0.12)`

**Typography - MUI h4 variant**:
- Header: fontSize 1.5rem (24px), fontWeight 700, lineHeight 1.334
- Letter-spacing: 0 (exact MUI default)
- Color: #3b82f6 (primary)
- Labels: fontSize 0.875rem, fontWeight 400, color rgba(0,0,0,0.6)

**Form Inputs - MUI TextField outlined**:
- Min-height: 56px (MUI standard)
- Padding: 16.5px 14px (MUI TextField exact)
- Border: 1px solid #cbd5e1 (slate-300)
- Border-radius: 8px
- Font: 1rem, fontWeight 400, lineHeight 1.4375em
- Letter-spacing: 0.00938em (MUI default)
- Transition: border-color 200ms cubic-bezier(0.4, 0, 0.2, 1)
- Hover: border-color rgba(0,0,0,0.87)
- Focus: border-color #3b82f6, border-width 2px, padding adjust 15.5px 13px

**Buttons - MUI Button contained primary**:
- Min-height: 56px
- Padding: 12px 24px
- Background: #3b82f6
- Border-radius: 8px
- Font: 0.9375rem, fontWeight 600, lineHeight 1.75
- Letter-spacing: 0.02857em
- Text-transform: none (MUI default)
- Shadow: MUI elevation 2 (0px 2px 4px -1px rgba...)
- Hover: background #2563eb, MUI elevation 4
- Active: MUI elevation 6
- Disabled: background rgba(0,0,0,0.12), color rgba(0,0,0,0.26)

**Checkbox**:
- Size: 18x18px
- Accent-color: #3b82f6
- Margin-right: 9px

**Links**:
- Color: #3b82f6
- FontWeight: 500
- Hover: color #2563eb + underline
- Transition: 200ms cubic-bezier(0.4, 0, 0.2, 1)

**Alerts - MUI Alert component style**:
- Border-radius: 8px
- Padding: 12px 16px
- Font-size: 0.875rem
- Line-height: 1.43
- Letter-spacing: 0.01071em
- Error: background #fef2f2, color #991b1b, border #fecaca
- Success: background #f0fdf4, color #065f46, border #bbf7d0
- Info: background #eff6ff, color #1e40af, border #bfdbfe
- Warning: background #fffbeb, color #92400e, border #fde68a

**Responsive - MUI xs breakpoint (600px)**:
- Card: padding 24px, border-radius 16px
- Typography: fontSize 1.25rem
- Inputs/Buttons: min-height 48px, fontSize 0.9rem

`/keycloak/themes/sdmis-blue/login/resources/css/custom.css` (464 lines):
- **✨ ADVANCED MATERIAL UI FEATURES**

**Animations - MUI Motion**:
- fadeIn: opacity 0→1, translateY 8px→0, 225ms cubic-bezier(0.4, 0, 0.2, 1)
- slideIn: opacity 0→1, translateX -8px→0, 225ms cubic-bezier(0.4, 0, 0.2, 1)
- Applied to .card-pf and .alert

**Social Providers - MUI Button outlined**:
- Min-height: 48px, padding 10px 20px
- Border: 1px solid rgba(0,0,0,0.23)
- Border-radius: 8px
- Hover: background rgba(59,130,246,0.04), border-color #3b82f6, MUI elevation 2
- Active: background rgba(59,130,246,0.12)
- Gap: 12px between buttons

**Focus States**:
- Outline: 2px solid #3b82f6
- Outline-offset: 2px
- Border-radius: 4px for general elements
- Button focus: outline-offset -2px

**Form Validation**:
- Error: border-color #d32f2f (MUI error.main)
- Success: border-color #2e7d32 (MUI success.main)
- Error message: color #d32f2f, fontSize 0.75rem, lineHeight 1.66, letterSpacing 0.03333em
- Margin: 4px top, 14px left (aligns with input padding)

**Loading States**:
- Spinner: 20x20px, border 2px, border-top-color white
- Animation: spin 0.6s linear infinite
- Button loading: position relative, color transparent, ::after spinner centered

**Password Strength Indicator**:
- Display: flex, gap 4px, height 4px
- Bars: flex 1, background rgba(0,0,0,0.12), border-radius 2px
- Weak: #d32f2f, Medium: #ed6c02, Strong: #2e7d32
- Transition: 200ms cubic-bezier(0.4, 0, 0.2, 1)

**Tooltips - MUI Tooltip**:
- Background: rgba(97,97,97,0.92)
- Color: white
- Border-radius: 4px
- Padding: 6px 12px
- Font-size: 0.625rem, fontWeight 500, lineHeight 1.4
- Arrow: 4px triangle with border-color
- Transition: opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)
- Z-index: 1500

**Dividers**:
- Height: 1px, background rgba(0,0,0,0.12)
- Margin: 24px 0
- Text divider: flex with ::before/::after lines, margin 16px

**Accessibility**:
- .sr-only / .visually-hidden: absolute positioning, 1x1px, overflow hidden
- Skip link: absolute top -40px, focus top 0, background #3b82f6

**Print Styles**:
- Background: white
- Card: border 1px solid rgba(0,0,0,0.12), no shadow
- Button: border 1px solid rgba(0,0,0,0.12)

**High Contrast Mode**:
- Card: border 2px solid #000
- Inputs: border 2px solid #000
- Buttons: border 2px solid #000
- Links: text-decoration underline

**Reduced Motion**:
- All animations: 0.01ms duration, 1 iteration
- Transitions: 0.01ms
- Scroll-behavior: auto

**Dark Mode Support** (placeholder):
- Comment block for future dark mode variables
- Currently using light theme only

**8. Registration Page - ⭐ 2-COLUMN LAYOUT** (2026-01-06)

**Problem**: Registration form was too long, required scrolling, not user-friendly.

**Solution**: Custom Freemarker template with 2-column grid layout matching Material UI style.

**File Created**: `/keycloak/themes/sdmis-blue/login/register.ftl`
- Custom registration template using Freemarker (Keycloak template engine)
- Imports base `template.ftl` layout
- Two-column grid layout for form fields

**Layout Structure**:
- **Left Column**:
  * First Name (firstName)
  * Last Name (lastName)
  * Email (email)
  
- **Right Column**:
  * Username (username) - if not using email as username
  * Password (password)
  * Confirm Password (password-confirm)

**CSS Added to custom.css**:
```css
/* Registration grid - two columns side by side */
.registration-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-bottom: 24px;
}

.registration-column {
    display: flex;
    flex-direction: column;
    gap: 0;
}

/* Responsive: stack columns on mobile */
@media (max-width: 768px) {
    .registration-grid {
        grid-template-columns: 1fr;
        gap: 0;
    }
}

/* Make registration card wider for two columns */
#kc-register-form .card-pf {
    max-width: 720px;
}

@media (max-width: 768px) {
    #kc-register-form .card-pf {
        max-width: 480px;
    }
}

/* Back to login link - matches MUI Link style (2026-01-07) */
#kc-register-form #kc-form-options a {
    color: #3b82f6;
    text-decoration: none;
    font-weight: 500;
    font-size: 0.875rem;
    transition: color 200ms cubic-bezier(0.4, 0, 0.2, 1) 0ms;
}

#kc-register-form #kc-form-options a:hover {
    color: #2563eb;
    text-decoration: underline;
}
```

**Features**:
- **Two-column grid**: `grid-template-columns: 1fr 1fr` with 24px gap
- **No scrolling needed**: All fields visible on screen
- **Better grouping**: Personal info (left) vs Account credentials (right)
- **Same MUI styling**: Uses same button/input styles as signin page
- **Fully responsive**: Stacks to single column on mobile (<768px)
- **Wider card**: 720px max-width for desktop (vs 480px for login)
- **Error handling**: Displays validation errors below each field
- **Accessibility**: Proper aria-invalid attributes, error messages with aria-live
- **Back to Login link**: At bottom of form
- **Register button**: Full-width MUI primary button at bottom

**Form Validation**:
- Real-time error messages per field (firstName, lastName, email, username, password, password-confirm)
- Error styling inherited from MUI error states (border-color #d32f2f)
- Error messages shown with proper spacing and color

**reCAPTCHA Support**:
- Conditional rendering if recaptcha is required
- Compact size for better mobile experience

**Localization**:
- Uses Keycloak i18n messages: `${msg("firstName")}`, `${msg("email")}`, etc.
- Supports all Keycloak-supported languages

**Cache Busting**:
- theme.properties updated: `?v=20260106-reg`
- Comment: "Material UI Design System - Complete Rewrite + Registration 2-Column Layout 2026-01-06"

**Visual Result**:
- ✨ No scrolling required on registration page
- ✨ Better information grouping (personal left, credentials right)
- ✨ Same professional MUI styling as login page
- ✨ Wider card (720px) to accommodate two columns comfortably
- ✨ Mobile-friendly: automatically stacks to single column
- ✨ Perfect visual consistency with signin page
- ✨ **"Back to login" link now matches MUI Link style** (color #3b82f6, font-weight 500, hover effects) ⭐ NEW (2026-01-07)

**Testing**:
1. Restart Keycloak: `docker compose restart keycloak`
2. Clear browser cache: Ctrl+Shift+R
3. Visit: http://localhost:8080/realms/sdmis-realm/protocol/openid-connect/registrations?client_id=account&response_type=code
4. Verify two-column layout on desktop, single column on mobile

**Cache Busting**:
- theme.properties updated: `?v=20260106-mui`
- Comment: "Material UI Design System - Complete Rewrite 2026-01-06"

**Visual Result**:
- Keycloak login pages now look **IDENTICAL** to client signin.tsx
- Professional, clean, modern Material UI aesthetic
- Perfect consistency across authentication flow
- No more purple gradient (#667eea removed)
- All spacing, typography, shadows, colors match MUI exactly
- **Form groups**: margin-bottom 24px (MUI spacing 3)
- **Labels**: fontSize 0.875rem, fontWeight 6 00, color #1e293b, margin-bottom 8px
- **Checkbox**: width 18px, accent-color #3b82f6
- **Responsive**: breakpoint 599px (MUI xs), padding adapté
- **Spacing**: Aligné sur spacing MUI (8px, 16px, 24px, 32px)

`/keycloak/themes/sdmis-blue/login/resources/css/login.css` (24 lignes):
- Background global #f8fafc
- Reset PatternFly conflicting styles
- Font Inter/Roboto
- Hide PatternFly branding

**Résultat**: Les pages Keycloak ressemblent maintenant **EXACTEMENT** à signin.tsx avec le thème MUI

### Infrastructure Fix (2026-01-06 soir)

**Problème Keycloak PostgreSQL résolu**:
- **Erreur**: `FATAL: password authentication failed for user "keycloak_user"`
- **Cause**: L'utilisateur `keycloak_user` et la base `keycloak_db` n'existaient pas dans PostgreSQL
- **Solution**: Créé script d'initialisation `/bdd/init-db/01-init-keycloak.sql`
  * Crée l'utilisateur: `CREATE USER keycloak_user WITH PASSWORD 'keycloak_pass'`
  * Crée la base: `CREATE DATABASE keycloak_db OWNER keycloak_user`
  * Accorde tous les privilèges sur le schéma public
  * Le script s'exécute automatiquement au premier démarrage de PostgreSQL
- **Résultat**: Keycloak démarre correctement et se connecte à PostgreSQL ✅
  * Message: "Keycloak 26.4.6 on JVM started in 27.088s. Listening on: http://0.0.0.0:8080"

**Architecture Base de Données**:
- PostgreSQL unique partagé entre:
  * Base `sdmis_db` (user: sdmis_user) - Données application
  * Base `keycloak_db` (user: keycloak_user) - Données Keycloak
- Script d'init dans `/bdd/init-db/` exécuté au premier démarrage
- Volume commenté pour permettre reset facile en dev

### Prochaines Étapes (Phase 3)

2. **Migrer Home Page**
   - Analyser structure actuelle
   - Container + Grid layout
   - Composants MUI

3. **Finaliser Map Component**
   - Migrer IncidentsSidebar vers Drawer MUI
   - Migrer overlay content vers MUI Typography/List
   - Supprimer dernières classes Tailwind si présentes

4. **Cleanup**
   - Supprimer `/assets/css/maps.css`
   - Supprimer `/assets/css/styles.css`
   - Retirer Tailwind du package.json

### Design System Appliqué

**Palette Active**:
- Primary: #3b82f6 (Bleu) - Navbar, buttons, titles, search border
- Secondary: #8b5cf6 (Violet) - Accents
- Background: #f8fafc (default), #ffffff (paper)
- Text: #1e293b (primary), #64748b (secondary)

**Spacing**:
- `sx={{ p: 2 }}` = 16px padding
- `sx={{ mb: 3 }}` = 24px margin-bottom
- `sx={{ gap: 2 }}` = 16px gap

**Responsive**:
- Drawer: permanent (>= 960px) / temporary (< 960px)
- AppBar: mobile only
- Map search: width adaptive `{ xs: '90%', sm: 350 }`
- useMediaQuery pour breakpoints

### Fichiers Migrés (100% ou Partiellement MUI)
1. ✅ `/client/src/theme/index.ts` - CRÉÉ
2. ✅ `/client/src/app.tsx` - MIGRÉ + menu debug logic
3. ✅ `/client/src/components/navbar.tsx` - MIGRÉ
4. ✅ `/client/src/pages/account.tsx` - MIGRÉ
5. ✅ `/client/src/components/map.tsx` - PARTIELLEMENT MIGRÉ (search + overlay)

### Fichiers Restants (À Migrer)
- ⏳ `/client/src/pages/auth/signin.tsx`
- ⏳ `/client/src/pages/auth/signup.tsx` (si existe)
- ⏳ `/client/src/pages/auth/debug.tsx` (contenu à migrer)
- ⏳ `/client/src/pages/home.tsx`
- ⏳ `/client/src/components/incidents-sidebar.tsx`
- ⏳ `/client/src/components/map.tsx` (reste du contenu overlay)

### Métriques
- **Classes Tailwind supprimées**: ~74 (66 + 8 map)
- **Composants MUI utilisés**: 25+
- **Progression**: 45% (Phase 1 & 2 + map search / 5 phases)
- **Estimation restante**: 1-2 semaines

### Testing
```bash
cd /home/rayane/Documents/CPE4/Projet/client
npm run dev  # Port 5174 actif
```

**Vérifications**:
- ✅ Navbar drawer permanent (desktop)
- ✅ Burger menu (mobile <960px)
- ✅ Account page affichage correct
- ✅ Tabs Profile/Admin fonctionnels
- ✅ Bouton "Modifier" édition
- ✅ Map search bar MUI styled avec SearchIcon
- ✅ Menu visible sur /auth/debug en développement

### Dernières Modifications (2026-01-06)

**Map Search Input**:
- Avant: `<input className="w-full bg-blue-300..."/>`
- Après: `<TextField fullWidth InputProps={{ startAdornment: <SearchIcon /> }} />`
- Wrapper: `<Paper elevation={3} sx={{ position: 'absolute', top: 16, left: 16 }}>`

**Map Overlay**:
- Avant: `<div className="relative cursor-auto bg-blue-200...">`
- Après: `<Paper elevation={4} sx={{ position: 'relative', cursor: 'auto', width: { xs: 280, sm: 320 }}}>`

**Map Loading States**:
- Avant: `<div>Chargement de la carte...</div>` et `<div>Erreur...</div>`
- Après: `<CircularProgress size={60} />` + `<Typography variant="h6">` + `<Alert severity="error">`
- Centré avec Box + flexbox + minHeight 100vh

**Debug Page Menu**:
- Logique: `shouldShowMenu = !isAuthRoute || (isDebugPage && isDevelopment)`
- Permet navigation depuis /auth/debug sans perdre le menu

---

## Contexte Précédent (Avant Refonte)

- **Debug Menu Link**: Added conditional `/auth/debug` link to sidebar navigation that only appears in development mode (checked via `import.meta.env.DEV`). This provides easy access to authentication debugging tools during development while keeping the production UI clean.
- **User Data Debugging Issue**: Investigating null/undefined user data in account page despite successful authentication. Added comprehensive debug logging to AuthProvider and account page to trace data flow from Keycloak token parsing to React Context. Created dedicated debug page at `/auth/debug` to visualize auth state, user context, and Keycloak token data.
- **Debug Tools**: Created `/client/src/pages/auth-debug.tsx` - comprehensive authentication debug page showing Auth Context status, user data from useAuth(), Keycloak instance state, token parsed data, and troubleshooting recommendations. Accessible at `/auth/debug` route.
- **User Data Storage Documentation**: Created comprehensive guide (`/client/USER-DATA-STORAGE.md`) explaining how user data is stored and accessed throughout the application. User data from Keycloak JWT token (username, email, name) is stored in AuthProvider state and accessible via `useAuth()` hook in any component.
- **Enhanced Signin Display**: Updated signin page to display all user data properties (username, email, name) in a structured format with visual indication that data is stored in the `user` variable from `useAuth()`.
- **Profile Page Tabs**: Added Material UI tabs to the account/profile page with two tabs: "Profile" (showing existing user profile content) and "Admin" (placeholder for future admin functionality). The implementation uses MUI's Tabs and Tab components with custom styling matching the project's blue color scheme.
>>>>>>> 4cc3118 (Update keycloak)
=======
- **Casernes on map**: Added display of all casernes from the database on the map component. Created a custom hook `useCasernes` to fetch casernes from `/api/infrastructure/casernes` endpoint and render them as markers at their database coordinates using the station icon. Each caserne marker displays the caserne name on hover.
- **Code review notes (2026-01-06)**: Duplicate `fetchWithAuth` helpers exist (`client/src/lib/api.ts` vs `client/src/lib/fetchWithAuth.ts`) with differing header/credentials behavior; converge on one. `auth-context.tsx` runs `initKeycloak` on every render because the effect lacks a dependency array. `useCasernes`/`useTeams` hardcode `http://localhost:8081`; consider env-driven base URL and abort on unmount to avoid state updates after teardown.
>>>>>>> 55b0212 (Improve interface)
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
