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

# System Patterns

## 🎨 UI/UX Architecture (Material UI Migration)

### Styling Pattern - MUI First
**Ancien pattern (Legacy - À éliminer)**:
```tsx
// ❌ Ne plus faire: Tailwind classes
<div className="flex flex-col gap-6 bg-blue-200 p-8 rounded-lg">

// ❌ Ne plus faire: CSS custom
<div className="custom-navbar">
<style>.custom-navbar { ... }</style>

// ❌ Ne plus faire: Inline styles
<div style={{ padding: "20px", background: "#f0f0f0" }}>
```

**Nouveau pattern (MUI - À utiliser)**:
```tsx
// ✅ Faire: MUI Components + sx prop
<Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, bgcolor: 'primary.light', p: 3, borderRadius: 2 }}>

// ✅ Faire: Theme values
<Paper sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>

// ✅ Faire: Responsive avec breakpoints
<Box sx={{ p: { xs: 2, md: 4 }, display: { xs: 'block', md: 'flex' } }}>
```

### Component Structure Pattern
```tsx
// Structure type d'un composant migré MUI
import { Box, Container, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

const MyComponent = () => {
  const theme = useTheme();
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Title
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Content
        </Typography>
      </Box>
    </Container>
  );
};
```

### Theme Configuration Pattern
```tsx
// theme.ts - Configuration centralisée
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#3b82f6' },
    secondary: { main: '#...' },
    // ...
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 700 },
    // ...
  },
  spacing: 8, // base unit
  shape: { borderRadius: 8 },
});

// app.tsx - Application du theme
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

<ThemeProvider theme={theme}>
  <CssBaseline />
  <App />
</ThemeProvider>
```

### Layout Pattern - MUI Components
```tsx
// Navigation: AppBar + Drawer
<AppBar position="fixed">
  <Toolbar>...</Toolbar>
</AppBar>
<Drawer variant="permanent">
  <List>...</List>
</Drawer>

// Content Layout: Container + Grid
<Container maxWidth="xl">
  <Grid container spacing={3}>
    <Grid item xs={12} md={6}>...</Grid>
  </Grid>
</Container>
```

### Form Pattern - MUI TextField
```tsx
// ❌ Ancien: Input HTML + Tailwind
<input className="w-full px-4 py-3 border-2 rounded-md" />

// ✅ Nouveau: TextField MUI
<TextField
  fullWidth
  variant="outlined"
  label="Email"
  type="email"
  sx={{ mb: 2 }}
/>
```

---

## Key Patterns
- **Environment-Based Feature Flags**: Development-only features (like debug pages) conditionally rendered using `import.meta.env.DEV` or `import.meta.env.MODE === 'development'`. This pattern keeps debug tools accessible during development while automatically hiding them in production builds.
- **Authentication Debugging**: Comprehensive debug logging throughout auth flow with emoji markers (🔍 inspect, ✅ success, ❌ error, ⚠️ warning, ⏳ loading) for visual identification. Debug page (`/auth/debug`) provides real-time auth state visualization including Context status, Keycloak instance data, and token claims with automated troubleshooting recommendations.
- **User Data Storage & Access**: User authentication data (username, email, name) is extracted from Keycloak JWT token and stored in React Context via AuthProvider. The `user` state variable holds the data and is accessible throughout the app using the `useAuth()` hook. Data is automatically refreshed when token is renewed (every 60 seconds) and cleared on logout. Type-safe access with optional chaining recommended (`user?.username`). **Known Issue**: User data may appear null if token claims are missing - check Keycloak client mapper configuration.
- **Material UI Components**: Profile/account page uses Material UI's Tabs, Tab, and Box components for tabbed navigation. Custom sx prop styling applied to match project's blue (#3b82f6) color scheme. Tab content conditionally rendered based on activeTab state.
- **Component Extraction**: Profile content extracted into ProfileTab component, admin content in AdminTab component for better code organization and maintainability.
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
- **Data-Driven NPC Placement**: NPC rectangles are synthesized from `npcs.json` position metadata, keeping characters anchored to single-tile footprints even after world regeneration.
