import * as THREE from 'three';

export const CASE_SPACING = 1.1;
export const BOOMBOX_MODEL_URL = '/models/boombox_v2_sanslight.glb'; // adapte le préfixe selon ton bundler / public/

// Helpers pour encoder proprement les espaces et caractères spéciaux dans les URLs
const audioUrl = (path) => encodeURI(`/audio/${path}`);
const projectMediaUrl = (filename) => encodeURI(`/images/project/${filename}`);

// ============================================================================
// PISTES AUDIO (NOMS EXACTS DE /public/audio)
// ============================================================================
const KERNEL_TRACK = {
  title: 'KERNEL',
  artist: 'Altas Echo',
  url: audioUrl('Altas-echo/KERNEL.wav'),
  bpm: 174,
  genre: 'Drum & Bass',
};

const FOLIE_REMIX_TRACK = {
  title: 'À la folie (Remix)',
  artist: 'Altas Echo',
  url: audioUrl('Altas-echo/Remixalalfolie_vo3 .wav'),
  bpm: 174,
  genre: 'Drum & Bass',
};

const ARCADE_PLAYLIST = [
  {
    title: 'Menu Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/menu_backgroundmusic.wav'),
    bpm: 172,
  genre: 'Jungle',
  },
  {
    title: 'Space Invader Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/sapce_invadermusic.wav'),
    bpm: 95,
    genre: 'Mid-tempo',
  },
  {
    title: 'Snake Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/snake_backgrounmusic.wav'),
    bpm: 170,
    genre: 'Drum & Bass',
  },
  {
    title: 'Squash Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/squash_backgroundmusic.wav'),
    bpm: 119,
    genre: 'Pop-funk',

  },
  {
    title: 'Tetris Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/tetris_backgroundmusic.wav'),
    bpm: 140,
    genre: 'Russian Post-punk',
  },
];

const AMERIE_TRACK = {
  title: '1 Thing (DJibouti Dub) [Master]',
  artist: 'Amerie',
  url: audioUrl('Amerie - 1 Thing (DJibouti Dub) [Master].wav'),
  bpm: 127,
  genre: 'House / Funk',
};

const BLACK_VEIL_TRACK = {
  title: 'In The End',
  artist: 'Black Veil Brides',
  url: audioUrl('Black Veil Brides - In The End.mp3'),
  bpm: 140,
  genre: 'Rock',
};

const CALLEN_TRACK = {
  title: 'Break of Dawn (Oscilloscope Music)',
  artist: 'C. Allen',
  url: audioUrl('C. Allen Break of Dawn (Oscilloscope Music).mp3'),
  bpm: 128,
  genre: 'OSciloscope / Experimental',
};

const DAFT_PUNK_TRACK = {
  title: 'Around the World (WESTEND EDIT)',
  artist: 'Daft Punk',
  url: audioUrl('DAFT PUNK - AROUND THE WORLD (WESTEND EDIT).wav'),
  bpm: 128,
  genre: 'techhouse',
};

const JMJ_TRACK = {
  title: 'Fourth Rendez-Vous',
  artist: 'Jean-Michel Jarre',
  url: audioUrl('Jean-Michel Jarre - Fourth Rendez-Vous.mp3'),
  bpm: 132,
  genre: 'Progressive Electronic',
};

const MODJO_TRACK = {
  title: 'Lady (Hear Me Tonight) (Radio Edit) (HQ)',
  artist: 'Modjo',
  url: audioUrl('Modjo - Lady (Hear Me Tonight) (Radio Edit) (HQ).mp3'),
  bpm: 126,
  genre: 'French House',
};
const NO_CHASER_TRACK = {
  title: 'No Chaser',
  artist: 'Verso feat. Altas Echo',
  url: audioUrl('Altas-echo/MASTER 28 Nov v9.wav'),
  bpm: 173,
  genre: 'Drum & Bass',
};

// ============================================================================
// PROJETS (COMPÉTENCES EN PREMIER, PUIS MÉDIAS & MODULES)
// ============================================================================
const RAW_PROJECTS = [
  {
    id: 'altas-echo',
    title: 'Altas Echo',
    description:
      'Projet de production Drum & Bass et Bass Music (Dancefloor, Jump-Up, Neurofunk) né en 2022. Alliant sound design complexe autodidacte et performance scénique, Altas Echo s’impose comme une identité forte à la croisée de la puissance technique et de la dynamique live.',
    coverUrl: '/images/altasechoprojectcover.png',
    audio: {
      ...NO_CHASER_TRACK,
      playlist: [NO_CHASER_TRACK,KERNEL_TRACK, FOLIE_REMIX_TRACK],
    },
    skills: [
      'REAPER (Mix & Master)',
      'Sound Design Neuro & Bass',
      'Multi-instrumentiste Autodidacte',
      'Performance DJ & Live',
      'Sonorisation & DMX',
      'Direction Artistique',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'REAPER (Mix & Master)',
          'Sound Design Neuro & Bass',
          'Multi-instrumentiste Autodidacte',
          'Performance DJ & Live',
          'Sonorisation & DMX',
          'Direction Artistique',
        ],
      },
      {
        type: 'image',
        url: projectMediaUrl('logoaltas.png'),
        caption: 'Identité visuelle & logotype Altas Echo.',
      },
      {
        type: 'image',
        url: projectMediaUrl('IMG_20261201_152703_380.jpg'),
        caption:
          'Prochain son d’Altas Echo en featuring avec Verso, DJ de Montpellier.',
      },
      {
        type: 'module',
        title: 'Parcours & Évolution Scénique',
        content:
          'Débuté en chambre en 2022, le projet prend son envol sur la scène étudiante (tournée Polytech 2025-2026) avant de toucher la scène de Montpellier et d’accéder à des résidences artistiques. Fort d’une solide expérience scénique au sein de groupes de rock, Altas Echo fait danser les foules sur des sonorités hybrides, soutenues par de nombreux DJs en France.',
      },
      {
        type: 'image',
        url: projectMediaUrl('Screenshot_20260121-184707.png'),
        caption: 'Altas Echo à Piñata Records à Montpellier en 2025.',
      },
      {
        type: 'image',
        url: projectMediaUrl('runthatcover.jpeg'),
        caption: 'Artwork & direction artistique — Single / Release.',
      },
      {
        type: 'module',
        title: 'Identité Sonore & Sound Design',
        content:
          'Une Drum & Bass percutante à la croisée de la Dancefloor accessible, du Jump-Up énergique et du Neurofunk technique. Le projet repose sur une armada de remix personnels et une approche autodidacte complète du mixage, du mastering et des instruments (piano, synthés, guitare, basse, batterie).',
      },
      {
        type: 'module',
        title: 'Polyvalence Scénique & Technique',
        content:
          'Au-delà de la production, le projet englobe la sonorisation complète de groupes, l’installation matérielle et la programmation DMX de systèmes lumière, apportant une compréhension globale des contraintes de la scène.',
      },
      {
        type: 'image',
        url: projectMediaUrl('WhatsApp Image 2026-11-22 at 14-24-15.jpeg'),
        caption: 'En action — Set & régie live.',
      },
    ],
  },
  {
    id: 'swp',
    title: 'Screen Wall Project (SWP)',
    description:
      'Installation scénographique murale constituée de 20 moniteurs rétro récupérés, alimentés en réseau local (LAN) par des flux NDI, du VJing Resolume et des scènes 3D Blender réactives au son.',
    coverUrl: '/images/swpcover.png',
    audio: {
      ...DAFT_PUNK_TRACK,
      playlist: [DAFT_PUNK_TRACK],
    },
    skills: [
      'Flux Réseau NDI',
      'VJing Resolume Arena',
      'Blender 3D (Rendu temps réel)',
      'Réseaux LAN & Multi-PC',
      'Scénographie & Montage',
      'Gestion de Projet & Financement',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Flux Réseau NDI',
          'VJing Resolume Arena',
          'Blender 3D (Rendu temps réel)',
          'Réseaux LAN & Multi-PC',
          'Scénographie & Montage',
          'Gestion de Projet & Financement',
        ],
      },
      {
        type: 'video',
        url: projectMediaUrl('comrecrutementlagone2.mp4'),
        caption: 'Premier trailer de communication & teasing (La Gône).',
      },
      {
        type: 'module',
        title: 'Concept & Récupération Matérielle',
        content:
          'Projet initié en mars par le constat du gaspillage d’anciens moniteurs. Une vingtaine d’écrans vintage ont été récupérés en 1 an afin d’assembler une structure murale d’affichage dynamique destinée à être positionnée derrière le DJ.',
      },
      {
        type: 'image',
        url: projectMediaUrl('PXL_20261122_155108300.jpg'),
        caption:
          'Les écrans du Screen Wall Project et leur disposition envisagée.',
      },
      {
        type: 'image',
        url: projectMediaUrl('0001.png'),
        caption: 'Rendu prévisionnel 3D de la structure scénographique (Blender).',
      },
      {
        type: 'module',
        title: 'Architecture Réseau & Flux Vidéo NDI',
        content:
          'Étude et déploiement du protocole NDI sur réseau Ethernet local (LAN) pour faire transiter les flux vidéo sans perte vers plusieurs PC nœuds connectés aux écrans. Pilotage et mixage vidéo en direct via Resolume Arena.',
      },
      {
        type: 'module',
        title: 'Visuels 3D & Synchronisation Audio',
        content:
          'Conception de visuels interactifs et boucles 3D sous Blender, synchronisés en temps réel avec le signal audio. Projet financé avec le soutien de l’école et du BDE, ciblant un lancement officiel pour février 2027 à Polytech Lyon.',
      },
    ],
  },
  {
    id: 'mini-arcade',
    title: 'Mini Arcade',
    description:
      'Mini borne d’arcade physique en carton et impression 3D intégrant un ESP32 en Bluetooth, une bande-son originale 80s faite à la main et une application Android Kotlin connectée à Firebase.',
    coverUrl: '/images/MiniArcadeCover.png',
    audio: {
      ...ARCADE_PLAYLIST[0],
      playlist: ARCADE_PLAYLIST,
    },
    skills: [
      'C++ (Firmware ESP32)',
      'Kotlin (Android)',
      'Bluetooth Low Latency',
      'Firebase',
      'Modélisation 3D & Craft',
      'Composition BO (Synthwave)',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'C++ (Firmware ESP32)',
          'Kotlin (Android)',
          'Bluetooth Low Latency',
          'Firebase',
          'Modélisation 3D & Craft',
          'Composition BO (Synthwave)',
        ],
      },
      {
        type: 'image',
        url: projectMediaUrl('PXL_20261201_155426144.MP.jpg'),
        caption: 'Borne physique de la Mini Arcade.',
      },
      {
        type: 'module',
        title: 'Architecture Hardware & Firmware ESP32',
        content:
          'Développement du firmware C++ sur ESP32 gérant la lecture des boutons physiques et une barre de LEDs d’immersion. La communication vers l’application Android s’effectue via un bus Bluetooth haut débit avec des messages légers, garantissant une latence imperceptible pour l’humain.',
      },
      {
        type: 'module',
        title: 'Application Android & Backend Firebase',
        content:
          'Développement de l’application compagnon en Kotlin pour interpréter le bus de commandes Bluetooth et faire tourner les jeux (Snake, Tetris, Space Invaders et une relecture de Pong). Sauvegarde et synchronisation des données sur Firebase.',
      },
      {
        type: 'image',
        url: projectMediaUrl('Screenshot_20261126-213546.png'),
        caption: 'Capture d’écran de l’application en jeu.',
      },
      {
        type: 'image',
        url: projectMediaUrl('Screenshot_20261126-213643.png'),
        caption: 'Deuxième capture d’écran de l’application en jeu.',
      },
      {
        type: 'module',
        title: 'Direction Artistique & Structure Physique',
        content:
          'Design visuel Synthwave des années 80 avec une bande-son originale complète (5 thèmes audio composés sur mesure sans IA). Conception physique combinant structure en carton réalisée à la main et composants imprimés en 3D.',
      },
      {
        type: 'image',
        url: '/images/MiniArcadeCover.png',
        caption: 'Structure physique & borne d’arcade.',
      },
    ],
  },
  {
    id: 'leaf',
    title: 'Leaf',
    description:
      'Projet de serre connectée modulaire et d’aide à la botanique urbaine, récompensé par le Prix du projet préféré des étudiants lors du salon de l’école.',
    coverUrl: '/images/leafcover.png',
    audio: {
      ...AMERIE_TRACK,
      playlist: [AMERIE_TRACK],
    },
    skills: [
      'Blender 3D (Modélisation)',
      'Étude de marché (SWOT / PESTEL)',
      'Design Produit & Modulabilité',
      'Communication & Pitch',
      'IoT / Serre connectée',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Blender 3D (Modélisation)',
          'Étude de marché (SWOT / PESTEL)',
          'Design Produit & Modulabilité',
          'Communication & Pitch',
          'IoT / Serre connectée',
        ],
      },
      {
        type: 'video',
        url: projectMediaUrl('0001-0250.mkv'),
        caption: 'Animation & maquette 3D de la serre modulaire (Blender).',
      },
      {
        type: 'module',
        title: 'Concept & Botanique Citadine',
        content:
          'Projet de création d’entreprise visant à accompagner les citadins dans le jardinage. L’idée repose sur des serres modularables adaptées à chaque type de plante (en commençant par les aromatiques) afin de réduire les coûts.',
      },
      {
        type: 'module',
        title: 'Modélisation 3D & Stratégie Marketing',
        content:
          'Première prise en main de Blender pour concevoir les maquettes 3D de la serre. Élaboration du dossier de création d’entreprise (SWOT, PESTEL) et travail d’expression ayant permis de remporter le prix du public au salon de l’école.',
      },
    ],
  },
  {
    id: 'croustracker',
    title: 'CROUS Tracker',
    description:
      'Application web d’aide aux étudiants centralisant les API des CROUS de France, proposant menus, avis et un LLM exécuté en local pour synthétiser les retours.',
    coverUrl: '/images/croustrackercover.png',
    audio: {
      ...MODJO_TRACK,
      playlist: [MODJO_TRACK],
    },
    skills: [
      'Node.js & JavaScript ES6',
      'Intégration d’API REST',
      'LLM Local (IA de synthèse)',
      'Développement Web',
      'UX / UI Étudiante',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Node.js & JavaScript ES6',
          'Intégration d’API REST',
          'LLM Local (IA de synthèse)',
          'Développement Web',
          'UX / UI Étudiante',
        ],
      },
      {
        type: 'image',
        url: projectMediaUrl('logo_CrousTracker_blanc.png'),
        caption: 'Logotype officiel CROUS Tracker.',
      },
      {
        type: 'module',
        title: 'Centralisation des Données CROUS',
        content:
          'Projet d’études libre conçu pour le quotidien étudiant. L’outil s’interface avec les API publiques des CROUS de France pour afficher les menus des restaurants universitaires, les horaires et les informations pratiques.',
      },
      {
        type: 'module',
        title: 'Traitement d’Avis par LLM Local',
        content:
          'Mise en place d’un modèle de langage (LLM) s’exécutant en local sur la machine de déploiement pour analyser et résumer automatiquement les avis déposés par les étudiants sur chaque restaurant.',
      },
    ],
  },
  {
    id: 'image-vectorisator',
    title: 'Image Vectorisator',
    description:
      'Algorithme bas niveau écrit intégralement en C et mathématiques appliquées, transformant une image matricielle (bitmap) en tracés vectoriels SVG via approximations de Bézier.',
    coverUrl: '/images/imagevectorisatorcover.png',
    audio: {
      ...BLACK_VEIL_TRACK,
      playlist: [BLACK_VEIL_TRACK],
    },
    skills: [
      'Langage C (Bas niveau)',
      'Gestion mémoire explicite',
      'Courbes de Bézier & Mathématiques',
      'Traitement d’image Bitmap',
      'Génération SVG',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Langage C (Bas niveau)',
          'Gestion mémoire explicite',
          'Courbes de Bézier & Mathématiques',
          'Traitement d’image Bitmap',
          'Génération SVG',
        ],
      },
      {
        type: 'module',
        title: 'Traitement Mathématique des Contours',
        content:
          'Développé dans le cadre d’un cours de mathématiques appliquées, cet outil analyse les pixels d’une image bitmap pour réaliser un détourage dynamique et calculer des approximations par courbes de Bézier.',
      },
      {
        type: 'module',
        title: 'Génération SVG & Rigueur C',
        content:
          'Transformation du réseau de courbes en un fichier SVG vectoriel parfait, idéal pour redimensionner des logos sans perte. Écrit entièrement en C avec une gestion rigoureuse de la mémoire système.',
      },
      {
        type: 'image',
        url: '/images/imagevectorisatorcover.png',
        caption: 'Rendu du vectorisateur d’images.',
      },
    ],
  },
  {
    id: 'struc-calc',
    title: 'StrucCalc',
    description:
      'Conception d’un processeur virtuel à partir de portes logiques fondamentales et création d’un compilateur C-vers-Assembleur avec théorie des langages et gestion des registres.',
    coverUrl: '/images/struccalcprojet.png',
    audio: {
      ...CALLEN_TRACK,
      playlist: [CALLEN_TRACK],
    },
    skills: [
      'Architecture Ordinateur (Transistors)',
      'Portes Logiques & Circuits',
      'Compilateur C vers Assembleur',
      'Théorie des Langages & Piles',
      'Gestion des Registres & ARM',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Architecture Ordinateur (Transistors)',
          'Portes Logiques & Circuits',
          'Compilateur C vers Assembleur',
          'Théorie des Langages & Piles',
          'Gestion des Registres & ARM',
        ],
      },
      {
        type: 'module',
        title: 'Du Transistor au Processeur',
        content:
          'Exploration approfondie du matériel informatique : assemblage théorique d’un processeur en partant des transistors, construction des portes logiques élémentaires puis création des composants complexes de calcul.',
      },
      {
        type: 'image',
        url: projectMediaUrl('alucirc.png'),
        caption: 'Schéma circuit de l’ALU (Unité Arithmétique et Logique).',
      },
      {
        type: 'module',
        title: 'Compilateur C & Bas Niveau',
        content:
          'Développement d’un compilateur traduisant du code C en Assembleur. Traitement de la théorie des langages, de la gestion de la pile d’exécution et de la manipulation directe des registres (en complément de l’architecture ARM).',
      },
      {
        type: 'image',
        url: projectMediaUrl('mainboardcirc.png'),
        caption: 'Schéma général du circuit principal (Mainboard).',
      },
      {
        type: 'image',
        url: '/images/struccalcprojet.png',
        caption: 'Schéma & architecture StrucCalc.',
      },
    ],
  },
  {
    id: 'vehicle-routing-problem',
    title: 'Vehicle Routing Problem',
    description:
      'Résolution et benchmark du problème de tournées de véhicules (VRP) avec plusieurs algorithmes de la théorie des graphes et méthodes d’optimisation linéaire.',
    coverUrl: '/images/vehiculeroutingproblemecover.png',
    audio: {
      ...JMJ_TRACK,
      playlist: [JMJ_TRACK],
    },
    skills: [
      'Théorie des Graphes',
      'Algorithmique Avancée',
      'Optimisation Linéaire',
      'Parcours en Largeur (BFS/DFS)',
      'Analyse de Complexité',
    ],
    blocks: [
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Théorie des Graphes',
          'Algorithmique Avancée',
          'Optimisation Linéaire',
          'Parcours en Largeur (BFS/DFS)',
          'Analyse de Complexité',
        ],
      },
      {
        type: 'module',
        title: 'Algorithmique & Théorie des Graphes',
        content:
          'Étude comparative d’algorithmes sur des jeux de données de livraisons sous contraintes : implémentation de parcours en largeur, approximations linéaires et heuristiques de recherche d’itinéraires.',
      },
      {
        type: 'module',
        title: 'Benchmark & Prise de Décision',
        content:
          'Analyse des performances pour déterminer le compromis idéal entre rapidité de calcul et qualité de la solution (trajet le plus court vs temps d’exécution) selon le contexte d’exploitation.',
      },
      {
        type: 'image',
        url: '/images/vehiculeroutingproblemecover.png',
        caption: 'Visualisation de graphes et tournées.',
      },
    ],
  },
];

const centerOffset = ((RAW_PROJECTS.length - 1) * CASE_SPACING) / 2;

export const PROJECTS = RAW_PROJECTS.map((project, index) => ({
  ...project,
  x: Number((index * CASE_SPACING - centerOffset).toFixed(2)),
}));

// ============================================================================
// CONSTANTES DE SCÈNE, BOÎTIERS & SPEAKERS (À AJOUTER EN BAS DE projects.js)
// ============================================================================
export const CASE_BASE_Y = 0;
export const CASE_BASE_Z = 0;
export const CASE_HOVER_LIFT_Y = 0.25;
export const CASE_BG_POS = new THREE.Vector3(0, -0.8, -1.2);
export const CD_BASE_POS = new THREE.Vector3(0, 0, 0);
export const JEWEL_CASE_SCALE = 1;
// ============================================================================
// CAMÉRA & BOOMBOX (REPOS + ÉTAT ACTIF)
// ============================================================================
export const CAM_POS = new THREE.Vector3(0, 0.7, 4.5);
export const CAM_TARGET = new THREE.Vector3(-0.15, -0.05, 0);

export const BOOMBOX_POS = new THREE.Vector3(0.2, -2.15, -0.2);
export const BOOMBOX_SCALE = 4.2;

export const BOOMBOX_ACTIVE_POS = new THREE.Vector3(1.35, -0.45, 1.15);
export const BOOMBOX_ACTIVE_SCALE = 4.2;
export const BOOMBOX_SMOOTH_SPEED = 5.2;

// ============================================================================
// JEWEL CASE SÉLECTIONNÉE & OUVERTURE DU CAPOT
// ============================================================================

// On décale le modèle de -0.5 en X pour que le centre du boîtier tombe sur (0,0,0) du casePivot
export const CASE_ROTATION_OFFSET = new THREE.Vector3(0, 0, -4);
export const SELECTED_CASE_POS = new THREE.Vector3(-1.55, -0.08, 1.35);
export const FACE_OFFSET_ANGLE = Math.PI / 2 + Math.PI;

export const CASE_OPEN_AXIS = 'y';
export const CASE_OPEN_ANGLE = -0.5;
export const CASE_OPEN_DELAY = 0.2;
export const CASE_CLOSE_AFTER_EJECT_TIME = 0.85;

// ============================================================================
// ÉTAPE 1 : SLIDE DE SORTIE (P0 -> P1 DANS LE REPÈRE LOCAL DE JEWEL CASE)
// ============================================================================
export const CD_SLIDE_START_TIME = 0.35;
export const CD_SLIDE_DURATION = 0.35;
export const CD_SLIDE_OUT_OFFSET = new THREE.Vector3(0, 0, -2.25);

// ============================================================================
// ÉTAPE 2 : COURBE DE BÉZIER (P1 -> P2 -> P3 EN ESPACE MONDE)
// ============================================================================
export const CD_CURVE_START_TIME = CD_SLIDE_START_TIME + CD_SLIDE_DURATION;
export const CD_CURVE_DURATION = 0.9;

export const CD_CURVE_MID_FACTOR = 0.55;
export const CD_CURVE_LIFT_Y = 1.15;

// ============================================================================
// ÉTAPE 3 : RELAIS & INSERTION DANS LA BOOMBOX (REPÈRE LOCAL DE BOOMBOX)
// ============================================================================
export const BOOMBOX_CD_SCALE = 0.12;

export const CD_BOOMBOX_DROP_OFFSET = new THREE.Vector3(0.1, 0.25, 0.14);
export const CD_APPROACH_OFFSET = CD_BOOMBOX_DROP_OFFSET;
export const CD_BOOMBOX_APPROACH_OFFSET = new THREE.Vector3(-0.55, 0.25, 0.35);
export const CD_ARRIVE_THRESHOLD = 0.08;

export const BOOMBOX_CD_INSERT_OFFSET = new THREE.Vector3(0.1, 0.25, -0.1);
export const CD_BOOMBOX_INSERT_OFFSET = BOOMBOX_CD_INSERT_OFFSET;

export const BOOMBOX_CD_FLAT_ROTATION = new THREE.Euler(0, 0, 1.60);
export const CD_AXIS_OFFSET = new THREE.Euler(0, 0, 0);

export const CD_EXIT_LOCAL_OFFSET = CD_SLIDE_OUT_OFFSET;
export const CD_STEP_RIGHT_X = CD_SLIDE_OUT_OFFSET.x;
export const CD_STEP_BACK_Z = CD_SLIDE_OUT_OFFSET.z;
export const CD_EJECT_DURATION = CD_SLIDE_DURATION;
export const CD_EJECT_SMOOTH = 18;
export const CD_FLAT_ROTATION = BOOMBOX_CD_FLAT_ROTATION;
export const CD_TRAVEL_TO_BOOMBOX_DURATION = CD_CURVE_DURATION;
export const CD_INSERT_DURATION = 0.45;
export const BOOMBOX_CD_SPIN_AXIS = 'x';
export const BOOMBOX_CD_SPIN_SPEED = 4.5;

// ============================================================================
// SPEAKERS, SCROLL HORIZONTAL & TIMELINE UI
// ============================================================================
export const SPEAKERS_PULSE_DELAY = 0.25;

export const SCROLL_SENSITIVITY = 0.0022;
export const SCROLL_STEP = 1.65;
export const SCROLL_MAX_X = 4.4;
export const SCROLL_MIN_X = -4.4;

export const ANIMATION_COMPLETE_TIME = 1.65;
export const PLAYER_LOAD_DELAY = 1.8;

// ============================================================================
// DEBUG CONSTANTE ZONE
// ============================================================================

// Passe à false (ou commente) pour masquer les hitboxe
export const ENABLE_DEBUG_HITBOXES = false;
export const ENABLE_DEBUG_AXES = false;
export const BOOMBOX_HITBOX_SIZE = new THREE.Vector3(0.72, 0.45, 0.22);
export const BOOMBOX_HITBOX_OFFSET = new THREE.Vector3(0, 0.22, 0);


export const PROJECT_PANEL_POS = {
  left: '24px',
  top: '24px',
  width: 'min(400px, calc(100vw - 48px))',
  maxHeight: 'calc(100vh - 48px)',
};

export const AUDIO_PLAYER_POS = {
  right: '24px',
  bottom: '24px',
  width: 'min(420px, calc(100vw - 48px))',
};

export const SYNC_CONFIG = {
  // Fenêtre de détection transitoire / kick & snare (en secondes)
  transientCooldownSec: 0.085,
  // Vitesse de décroissance fluide (decay) des enveloppes
  kickDecayPerSec: 6.5,
  snareDecayPerSec: 8.0,
  energyDecayPerSec: 5.0,
  // Compensation de latence visuelle (secondes) pour caler sur AudioContext.currentTime
  visualLatencyOffsetSec: 0.015,
};