# Material UI Migration Plan

## Vue d'ensemble
Ce document détaille le plan de migration complète de l'interface vers Material UI v5.

## État Actuel

### Technologies UI Actuelles (Legacy)
- **Tailwind CSS**: Utilisé massivement pour layout, spacing, colors
- **CSS Custom**: Fichiers maps.css et styles.css
- **Inline Styles**: Dans les pages auth (signin, debug)
- **MUI Partiel**: Seulement Tabs/Tab/Box sur page account

### Composants à Migrer

#### 1. Navigation
- **Navbar** (`/client/src/components/navbar.tsx`)
  - État: Tailwind + CSS custom
  - Migration: AppBar + Drawer (responsive)
  - Complexité: Moyenne
  - Priorité: 🔴 Haute

#### 2. Pages
- **Account** (`/client/src/pages/account.tsx`)
  - État: Mix Tailwind + MUI (Tabs)
  - Migration: TextField, Avatar, Card, Paper
  - Complexité: Moyenne
  - Priorité: 🔴 Haute

- **Auth/SignIn** (`/client/src/pages/auth/signin.tsx`)
  - État: Inline styles React
  - Migration: Paper, Card, TextField, Button
  - Complexité: Faible
  - Priorité: 🟡 Moyenne

- **Auth/Debug** (`/client/src/pages/auth/debug.tsx`)
  - État: Inline styles
  - Migration: Table, Chip, Alert, Accordion
  - Complexité: Moyenne
  - Priorité: 🟢 Basse (dev only)

- **Home** (`/client/src/pages/home.tsx`)
  - État: À analyser
  - Migration: Container, Grid, Typography
  - Complexité: À déterminer
  - Priorité: 🟡 Moyenne

#### 3. Composants UI
- **Map** (`/client/src/components/map.tsx`)
  - État: Tailwind
  - Migration: Paper, TextField (search), Drawer (sidebar)
  - Complexité: Haute
  - Priorité: 🟡 Moyenne

#### 4. Layout Global
- **App.tsx**
  - État: Flex Tailwind
  - Migration: Box, Container, ThemeProvider setup
  - Complexité: Faible
  - Priorité: 🔴 Haute (fondation)

## Plan de Migration Détaillé

### Phase 1: Fondations (Semaine 1)
**Objectif**: Créer l'infrastructure MUI

1. **Créer Theme MUI** (`/client/src/theme/index.ts`)
   ```typescript
   - Définir palette (primary: #3b82f6, secondary, error, etc.)
   - Typography scale (h1-h6, body1-body2, button, caption)
   - Spacing system (8px base)
   - Breakpoints (xs: 0, sm: 600, md: 960, lg: 1280, xl: 1920)
   - Shape (borderRadius: 8)
   - Shadows/Elevations
   ```

2. **Configurer ThemeProvider** (`/client/src/app.tsx`)
   ```typescript
   - Wrapper ThemeProvider
   - CssBaseline (reset CSS)
   - GlobalStyles si nécessaire
   ```

3. **Créer Layout Components** (`/client/src/layouts/`)
   ```typescript
   - MainLayout: AppBar + Drawer + Container
   - AuthLayout: Centered Paper avec background
   ```

### Phase 2: Navigation (Semaine 1-2)
**Objectif**: Navbar moderne et responsive

1. **Créer AppBar Component**
   - Position fixed
   - Toolbar avec logo, title, actions
   - Mobile: burger menu → Drawer
   - Desktop: items inline

2. **Créer Drawer Component**
   - Variant temporary (mobile)
   - Variant permanent (desktop)
   - List avec ListItems/ListItemButtons
   - Icons de @mui/icons-material

3. **Intégrer au Layout**
   - MainLayout utilise AppBar + Drawer
   - Routing compatible
   - Active state sur menu items

### Phase 3: Pages Core (Semaine 2)
**Objectif**: Migrer pages principales

1. **Account Page**
   - Container maxWidth="lg"
   - Typography pour titres
   - Tabs MUI (déjà fait) améliorer styling
   - Card pour sections
   - TextField pour inputs (email, name)
   - Avatar MUI pour photo profil
   - Button variants (contained, outlined)
   - Supprimer classes Tailwind

2. **Auth Pages (SignIn/SignUp)**
   - AuthLayout centered
   - Paper/Card container
   - TextField pour inputs
   - Button avec loading state
   - Typography pour messages
   - Link component MUI

3. **Home Page**
   - Container + Grid layout
   - Cards pour sections
   - Typography hierarchy
   - Buttons/Links

### Phase 4: Composants UI (Semaine 3)
**Objectif**: Composants réutilisables MUI

1. **Forms**
   - TextField variants (outlined, filled)
   - Select avec MenuItem
   - Checkbox, Radio, Switch
   - FormControl, FormLabel, FormHelperText

2. **Feedback**
   - Snackbar pour notifications
   - Alert pour messages
   - Dialog pour modals
   - Backdrop, CircularProgress pour loading

3. **Data Display**
   - Table pour données tabulaires (debug page)
   - List pour listes
   - Chip pour tags
   - Tooltip pour infos

### Phase 5: Finitions (Semaine 3-4)
**Objectif**: Polish et optimisations

1. **Transitions & Animations**
   - Fade, Slide pour entrées/sorties
   - Collapse pour accordéons
   - Grow pour menus

2. **Responsive Design**
   - Test sur tous breakpoints
   - sx prop avec { xs, sm, md, lg }
   - Hidden component pour mobile/desktop

3. **Accessibilité**
   - ARIA labels
   - Keyboard navigation
   - Focus management
   - Contrast checker

4. **Performance**
   - Code splitting components
   - Lazy loading
   - Memoization si nécessaire

5. **Cleanup**
   - Supprimer Tailwind config
   - Supprimer CSS custom files
   - Remove unused dependencies
   - Update package.json

## Checklist Migration par Composant

### Template Checklist
Pour chaque composant migré:
- [ ] Remplacer HTML natif par composants MUI
- [ ] Supprimer className Tailwind
- [ ] Utiliser sx prop pour styling
- [ ] Utiliser theme values (colors, spacing)
- [ ] Ajouter variants appropriés
- [ ] Tester responsive (xs, sm, md, lg, xl)
- [ ] Vérifier accessibilité (ARIA, keyboard)
- [ ] Tester états (hover, focus, disabled, error)
- [ ] Documentation props/usage

## Ressources

### Documentation MUI
- API Components: https://mui.com/material-ui/api/
- Customization: https://mui.com/material-ui/customization/theming/
- Styling: https://mui.com/system/getting-started/the-sx-prop/

### Patterns Communs
```typescript
// Spacing
sx={{ p: 2 }}        // padding: 16px
sx={{ mb: 3 }}       // margin-bottom: 24px
sx={{ gap: 2 }}      // gap: 16px

// Colors
sx={{ color: 'primary.main' }}
sx={{ bgcolor: 'background.paper' }}
sx={{ borderColor: 'divider' }}

// Responsive
sx={{ 
  display: { xs: 'block', md: 'flex' },
  p: { xs: 2, md: 4 }
}}

// Pseudo-classes
sx={{
  '&:hover': { bgcolor: 'action.hover' },
  '&.Mui-selected': { color: 'primary.main' }
}}
```

## Métriques de Succès

### Critères d'Achèvement
- ✅ 0 className Tailwind restant
- ✅ 0 fichier CSS custom
- ✅ 100% composants utilisent MUI
- ✅ Theme MUI centralisé et documenté
- ✅ Responsive validé sur 3+ breakpoints
- ✅ Accessibilité score > 90%
- ✅ 0 régression fonctionnelle
- ✅ Build production réussit sans warnings

### Tests de Validation
1. Visual regression testing (screenshots avant/après)
2. Responsive tests (Chrome DevTools)
3. Accessibility audit (Lighthouse)
4. Cross-browser testing (Chrome, Firefox, Safari)
5. Performance check (bundle size)

## Timeline Estimée

**Total**: 3-4 semaines

- **Semaine 1**: Fondations + Navigation (Phase 1-2)
- **Semaine 2**: Pages core (Phase 3)
- **Semaine 3**: Composants UI + Début finitions (Phase 4-5)
- **Semaine 4**: Finitions + Testing + Cleanup (Phase 5)

## Notes
- Migration progressive: pas de "big bang"
- Tests réguliers à chaque phase
- Commits atomiques par composant migré
- Documentation au fur et à mesure
