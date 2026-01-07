# System Patterns

## Architectural Overview
- **Client-Only MVP**: Initial implementation runs entirely in the browser using HTML, CSS, and vanilla JavaScript. A future Node/Express backend in `server/` will provide persistence aligned with the schema.
- **Canvas Rendering Layer**: A central canvas element handles map rendering (background PNG) and dynamic sprites (player, mobs, NPCs, items overlays).
- **Dedicated Game Route**: `client/src/game/index.html` encapsulates the canvas, CVE panel, and inventory sidebar, while the root `index.html` serves as a lightweight landing page.
- **Component Decomposition**:
  - Rendering components (map renderer, sprite manager, UI overlays).
  - Game state modules (player state, inventory, mobs roster, NPCs, fight placeholder).
  - Input handler for click-to-move pathing.
  - Data loaders for JSON map metadata and CVE catalog.
  - UI widgets for CVE search, inventory panel, dialogue popups.
- **Event-Driven Updates**: Movement, spawning, and interactions publish events consumed by rendering and state modules.

## Data Sources
- **Map Metadata JSON**: Defines static objects with coordinates and type, enabling collision detection and spawn validation. Terrain entries (water, dirt) now map directly to sprite textures to render rivers and paths.
- **NPC Ledger JSON**: Maps NPC identifiers to dialogue text and reward items so proximity events can pull consistent flavor and loot tables.
- **CVE Catalog**: Fetched at runtime from `/cves/random?quantity=15` for initial population and `/cves/<id>` for specific deployments, with each selection spawning a mob instance bound to server data. The backend normalizes the English description into a `summary` field so the client can surface concise fight blurbs.
- **Persistence Layer**: Future API endpoints map to the supplied schema (Users, Items, Fights, CVEs). Initial phase may stub services.

## Key Patterns
- **Keycloak Theme Registration CSS Override Strategy**: Registration page must use !important flags to override base login.css styles. Container max-width: 1000px (increased from base 800px) for proper two-column display. Card elevation shadow: 0px 5px 5px -3px + 0px 8px 10px 1px + 0px 3px 14px 2px rgba(0,0,0) to match Material UI elevation 8. Button height: 56px (matches login button, not 48px). Grid gap: 32px for proper column spacing. Title font-size: 2rem. All CSS consolidated in single section to avoid rule duplication. Pattern: override base styles with specific selectors (#kc-register-form, body.login-pf #kc-register) and !important where needed for max-width.
- **Keycloak Theme Registration Layout**: Registration page uses two-column grid layout (1fr 1fr) with 32px gap for side-by-side form fields. Container max-width: 900px with margin: 0 auto for centering. Card padding: 48px. Left column contains: firstName, lastName, email. Right column contains: username, password, password-confirm. Responsive at 992px breakpoint (stacks to single column on tablets). Registration buttons use Material UI styling: gradient background (linear-gradient 135deg #3b82f6 to #2563eb), min-height: 48px, border-radius: 12px, font-weight: 600, elevated shadow with hover transform. Back-to-login link uses inline-flex with arrow icon (←) via ::before pseudo-element.
- **Authentication Security**: All pages require Keycloak authentication except /auth/signin and /auth/signup. Debug page (/auth/debug) explicitly checks authentication at start of useEffect with early return redirect if not authenticated. Menu visibility still respects dev mode (shows on debug page when authenticated in dev). Pattern: check specific protected routes BEFORE general auth route logic.
- **Modal-based Add/Delete Pattern**: Admin page uses Material UI Dialog components for add and delete operations. Add button is a special Grid item Card with dashed border, transparent bg, AddIcon, and "Ajouter X" text. Opens Dialog with form fields. Delete uses confirmation Dialog instead of browser confirm(). deleteTarget state holds { type, id, name } for deletion. Single shared delete modal for all entity types.
- **Add Button Card Design**: Dashed border (2px), primary color, transparent background, hover effect (action.hover bgcolor). Centered flexbox with AddIcon (large) and Typography. Acts as visual "slot" for adding new items in Grid. minHeight: 180 to match data card height.
- **Inline Edit Pattern**: Admin page uses inline editing in Grid cards. Each card has two states: view mode (display data with Edit/Delete IconButtons) and edit mode (TextFields with Save/Cancel IconButtons). Edit state tracked by ID (editingVehicle, editingBarrack, editingFirefighter) and temporary data object (editVehicleData, etc.). Save updates state array with map function, Delete filters array.
- **Conditional Menu Display**: App.tsx uses conditional logic to show/hide the navbar based on authentication status and route. Menu displays when `shouldShowMenu = isAuthenticated && (!isAuthRoute || (isDebugPage && isDevelopment))`, ensuring the menu appears on normal routes when authenticated, hides on auth pages (signin/signup), but shows on `/auth/debug` in development mode for easier debugging navigation.
- **Basic Credentials Authentication**: Express server implements username/password authentication using bcrypt for password hashing. Users can register with username, email, and password via POST `/auth/register` and login via POST `/auth/login`. Session-based authentication stores user data in express-session with httpOnly cookies for security.
- **Password Security**: Bcrypt with 10 salt rounds used for password hashing. Password hashes stored in User table with username and email UNIQUE constraints to prevent duplicates.
- **Session Management**: Express session middleware stores authenticated user data (id, username, email) in req.session.user. Session validated on protected routes via requireAuth middleware that checks for session.user existence.
- **Authentication API**: Four main endpoints: POST `/auth/register` (create account), POST `/auth/login` (authenticate), POST `/auth/logout` (destroy session), GET `/auth/status` (check authentication state). All endpoints use credentials: 'include' for cookie-based session management.
- **SPA-Style Section Navigation**: index.html uses multiple `<section>` elements with visibility toggling (section-visible/section-hidden classes) managed by base-website.js, mimicking modern SPA frameworks without routing libraries.
- **Entity Component Separation**: Distinguish entity data (position, type, state) from rendering logic to simplify updates.
- **Game Loop Abstraction**: Maintain a single animation loop coordinating physics, collisions, and draw calls.
- **UI-State Isolation**: Keep interface overlays (search, inventory, dialogue) decoupled from canvas updates via shared store or observer pattern.
- **Fight Overlay Orchestration**: A dedicated fight system watches for mob collisions, freezes movement, and pushes state into a modal overlay that exposes attack, retreat, and inventory-driven actions without interrupting the canvas loop.
- **Item Effect Mapping**: Inventory rewards map to deterministic combat effects via `core/fight.js`, letting narrative items (PrimTux USB, Tchap Pass, etc.) translate into simple heal or damage actions during encounters.
- **Severity-Weighted Encounters**: Enemy HP scales on a severity^1.5 curve, causing critical CVEs to absorb more turns while keeping low-risk threats brisk.
- **Mission Controls Overlay**: A modal settings overlay can tune player speed, camera zoom, and target mob population, pushing changes straight into shared state without reloading the session.
- **Minimap Overview**: A lightweight canvas renders the entire map with player and mob markers, updating alongside the main render loop and displayed as a circular overlay anchored to the canvas.
- **Guidance Compass**: Deploying a CVE locks a compass overlay that computes the vector between the player and the targeted mob, rotating a needle and displaying distance until the encounter triggers.
- **Tall-Grass Spawn Filtering**: Mob deployment scans precomputed tall-grass tile sets so threats only appear inside camouflaged patches while still respecting blocking and occupancy constraints.
- **Tile-Based Navigation**: Utilize a 20px tile grid across the 1000×1000 map with BFS pathfinding to honor blocking metadata during click-to-move operations.
- **Sprite-Tiled Terrain**: Terrain sprites (grass, dirt, wood, stone, water) tile across map segments to create rivers, structures, and pathways while keeping the underlying grid alignment intact.
- **Player Sprite Rendering**: The hero draws via a dedicated sprite with a procedural fallback until the image asset loads.
- **Responsive Viewport**: The camera renders into a canvas that scales with the available viewport, keeping the player centered while maintaining zoomed tile proportions.
- **Full-Height Layout**: The game route uses CSS grid to dedicate the full viewport height to the canvas while pinning the sidebar UI on the right.
- **Camouflaged Encounters**: CVE mobs render as tall grass sprites with a drop-shadow filter so encounters blend into vegetation until approached.
- **Dynamic Mob Deployment**: Random CVE selections spawn mobs onto free tiles using occupancy checks to avoid collisions with the player or existing entities.
- **Initial Threat Seeding**: On the first CVE fetch the client deploys a handful of random mobs from `/cve/random` so the world begins populated.
- **CVE Metadata Normalization**: Random batch payloads are normalized into cohesive objects carrying summary, severity, base CVSS, exploitability, imagery, and advisory links so the CVE panel and fight overlay consume the same contract.
- **Mob Seeding by ID**: Before placing mobs from the initial batch the client re-fetches each CVE by ID to ensure the full metadata payload is available for combat context and UI badges.
- **Terrain-Aware Spawns**: Water and dirt tiles are flagged as non-spawnable to keep randomized mobs on traversable ground.
- **Proximity-Triggered Rewards**: NPC interactions rely on Manhattan tile distance (≤2) to trigger dialogue overlays and one-time inventory grants per NPC, tracked via in-memory award sets.
- **Scrollable Sidebar**: The sidebar is a flex column with the CVE panel occupying the growing slot and scrolling within the viewport height.
- **Data-Driven NPC Placement**: NPC rectangles are synthesized from `npcs.json` position metadata, keeping characters anchored to single-tile footprints even after world regeneration.- **Admin Forms Pattern**: Account page Admin tab uses controlled form components with React useState hooks. Each form (vehicle, barracks, firefighter) maintains its own state object and handles submit with validation. Forms use MUI TextField with proper labels, placeholders, and required attributes. Submit handlers currently log to console and show alert (ready for backend integration).