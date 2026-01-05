# Project Brief

## Goal
Create a top-down adventure game inspired by Zelda and Pokemon rendered in HTML5 canvas. The experience blends exploration, NPC interactions, inventory management, and encounters with mobs represented by CVE entities.

## Scope
- Deliver a browser-based game using only native HTML, CSS, and JavaScript.
- Center the player sprite on screen while navigating across a map image.
- Support click-to-move mechanics, triggering combat when colliding with spawned mobs.
- Provide a sticky CVE search interface that spawns selected CVEs as mobs on the map.
- Manage map objects (mobs, water, trees, NPCs, etc.) via a JSON metadata file using top-left (0,0) coordinates.
- Enable NPC interactions that award items and add them to an in-game inventory.
- Persist user inventory, fights, and CVE data following the provided relational schema.

## Out of Scope
- Detailed combat mechanics (fight resolution TBD).
- Server infrastructure beyond storing and retrieving defined entities.
- Multiplayer or networking features.

## Success Criteria
- Functional single-player demo with navigation, spawning, NPC interaction, and inventory display.
- Cleanly separated client components to ease future extension.
- Memory bank kept current to preserve context between sessions.
