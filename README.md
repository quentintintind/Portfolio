# Portfolio 3D Interactif — Documentation & Passation (`README.md`)

## 1. But du portfolio & identité artistique

Ce portfolio a pour objectif de présenter de manière interactive et mémorable les projets d'ingénierie et de création d'un profil hybride (**développeur / créatif / producteur de musique électronique & visuel**).

Plutôt qu'un portfolio classique en liste ou en grille :
* L'univers repose sur une esthétique **Frutiger Aero sombre / rétro-futuriste** avec une mise en scène 3D centrée autour d'une **boombox** et de **boîtiers CD (`jewel cases`)** contenant chacun un disque (`cd`) et les tracks associés au projet.
* L'expérience vise une **chorégraphie fluide entre la scène 3D et l'interface** : sélectionner un boîtier déclenche l'ouverture du capot, la sortie du CD, son trajet vers la boombox, l'insertion / lecture audio, et l'apparition progressive de la fiche projet.
* L'identité visuelle doit éviter les clichés « générés par IA » : typographies soignées, contrastes maîtrisés, verre dépoli/transparence dosée et hiérarchie claire.

---

## 2. Stack technique

* **Frontend / UI** : React (hooks, refs, composants fonctionnels), Vite.
* **3D** : Three.js (`GLTFLoader`, `OrbitControls`, `Raycaster`, gestion de matrices/repères locaux & monde).
* **Audio** : hook custom `useAudioPlaylist` pilotant une instance HTMLAudio (gestion playlist, piste courante, lecture/pause, seek, volume, erreurs).

---

## 3. Architecture du projet

```text
src/
├── App.jsx / PortfolioApp.jsx        # Orchestration globale : état du projet sélectionné, flags de séquence, scroll, montage UI
├── data/
│   └── projects.js                   # Données des projets (titres, descriptions, covers, audio/playlists, blocs média) + constantes 3D & layout
├── hooks/
│   ├── usePortfolioCanvas.js         # Initialisation WebGLRenderer, caméra, OrbitControls, raycasting (hover/click), resize, cleanup
│   └── useAudioPlaylist.js           # Gestion de la playlist et de la lecture audio liée au projet sélectionné
├── scene/
│   ├── createScene.js                # Chargement des GLB (boombox, jewel-case, cd), textures de jaquettes, hiérarchie (casesGroup, boomboxCd, speakers)
│   └── animateScene.js               # Boucle d'animation : scroll horizontal, boombox, jewel cases, trajet linéaire du CD, haut-parleurs, flags UI
└── components/
    ├── HeroHeader.jsx                # Titre principal affiché quand aucun projet n'est sélectionné
    ├── HoverTooltip.jsx              # Tooltip contextuel au survol d'un boîtier (ex. « ouvrir ? »)
    ├── ProjectPanel.jsx              # Panneau descriptif du projet (apparition en fondu une fois prêt)
    └── AudioPlayerBar.jsx            # Barre de lecteur audio & playlist liée au projet