# Keycloak Custom Blue Theme

## Installation

Le thème est déjà monté dans Docker via le volume dans `docker-compose.yml`.

## Activation du thème

### Méthode 1 : Via l'interface Admin (Recommandé)

1. Démarrez Keycloak :

   ```bash
   docker-compose up -d
   ```
2. Accédez à l'admin console : http://localhost:8080/admin

   - Username: `root`
   - Password: `root`
3. Sélectionnez votre realm `sdmis-realm` (menu déroulant en haut à gauche)
4. Allez dans **Realm Settings** → **Themes**
5. Dans la section **Login theme**, sélectionnez `sdmis-blue`
6. Cliquez sur **Save**
7. Testez en vous déconnectant ou en ouvrant une fenêtre de navigation privée

### Méthode 2 : Via le realm-export.json

Ajoutez cette ligne dans votre `realm-export.json` :

```json
{
  "realm": "sdmis-realm",
  "loginTheme": "sdmis-blue",
  ...
}
```

Puis redémarrez Keycloak :

```bash
docker-compose down
docker-compose up -d
```

## Design Features

✨ **Design moderne en bleu** :

- Gradient bleu/violet élégant
- Carte de login avec effet glassmorphism
- Animations fluides
- Responsive design
- Boutons avec effets hover
- Champs de formulaire stylisés

## Personnalisation

Pour modifier les couleurs, éditez :

```
themes/sdmis-blue/login/resources/css/custom.css
```

Couleurs principales :

- Bleu principal : `#667eea`
- Violet : `#764ba2`

## Structure des fichiers

```
keycloak/
├── themes/
│   └── sdmis-blue/
│       └── login/
│           ├── theme.properties
│           └── resources/
│               └── css/
│                   ├── login.css
│                   └── custom.css
├── docker-compose.yml
└── realm-export.json
```
