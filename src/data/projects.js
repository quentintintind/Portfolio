import * as THREE from 'three';

export const CASE_SPACING = 1.1;

// Encodage propre pour gérer les espaces, parenthèses et crochets dans /public/audio
const audioUrl = (path) => encodeURI(`/audio/${path}`);

// ============================================================================
// PISTES AUDIO (NOMS EXACTS /public/audio)
// ============================================================================
const KERNEL_TRACK = {
  title: 'KERNEL',
  artist: 'Altas Echo',
  url: audioUrl('Altas-echo/KERNEL.wav'),
};

const FOLIE_REMIX_TRACK = {
  title: 'À la folie (Remix)',
  artist: 'Altas Echo',
  url: audioUrl('Altas-echo/Remixalalfolie_vo3 .wav'),
};

const ARCADE_PLAYLIST = [
  {
    title: 'Menu Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/menu_backgroundmusic.wav'),
  },
  {
    title: 'Space Invader Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/sapce_invadermusic.wav'),
  },
  {
    title: 'Snake Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/snake_backgrounmusic.wav'),
  },
  {
    title: 'Squash Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/squash_backgroundmusic.wav'),
  },
  {
    title: 'Tetris Theme',
    artist: 'Mini Arcade BO',
    url: audioUrl('mini-arcadeBO/tetris_backgroundmusic.wav'),
  },
];

const AMERIE_TRACK = {
  title: '1 Thing (DJibouti Dub) [Master]',
  artist: 'Amerie',
  url: audioUrl('Amerie - 1 Thing (DJibouti Dub) [Master].wav'),
};

const BLACK_VEIL_TRACK = {
  title: 'In The End',
  artist: 'Black Veil Brides',
  url: audioUrl('Black Veil Brides - In The End.mp3'),
};

const CALLEN_TRACK = {
  title: 'Break of Dawn (Oscilloscope Music)',
  artist: 'C. Allen',
  url: audioUrl('C. Allen Break of Dawn (Oscilloscope Music).mp3'),
};

const DAFT_PUNK_TRACK = {
  title: 'Around the World (WESTEND EDIT)',
  artist: 'Daft Punk',
  url: audioUrl('DAFT PUNK - AROUND THE WORLD (WESTEND EDIT).wav'),
};

const JMJ_TRACK = {
  title: 'Fourth Rendez-Vous',
  artist: 'Jean-Michel Jarre',
  url: audioUrl('Jean-Michel Jarre - Fourth Rendez-Vous.mp3'),
};

const MODJO_TRACK = {
  title: 'Lady (Hear Me Tonight) (Radio Edit) (HQ)',
  artist: 'Modjo',
  url: audioUrl('Modjo - Lady (Hear Me Tonight) (Radio Edit) (HQ).mp3'),
};

// ============================================================================
// PROJETS (MODULES, COMPÉTENCES & MÉDIAS)
// ============================================================================
const RAW_PROJECTS = [
  {
    id: 'altas-echo',
    title: 'Altas Echo',
    description:
      'Projet de production électronique et Drum & Bass (neurofunk, jump-up, liquid et fusions hybrides) composé, mixé et masterisé sous REAPER avec un focus sur le sound design, la basse et l’énergie.',
    coverUrl: '/images/altasechoprojectcover.png',
    audio: {
      ...KERNEL_TRACK,
      playlist: [KERNEL_TRACK, FOLIE_REMIX_TRACK],
    },
    skills: [
      'REAPER',
      'Sound Design',
      'Drum & Bass',
      'Mixage & Mastering',
      'Synthèse & Basses',
      'Direction Artistique',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Identité & Direction Sonore',
        content:
          'Projet personnel centré sur la Drum & Bass et les hybrides électroniques : travail poussé sur les textures de basses, la dynamique rythmique et l’identité visuelle associée aux sorties.',
      },
      {
        type: 'module',
        title: 'Workflow de Production',
        content:
          'Composition, arrangement, sound design, mixage et mastering réalisés sous REAPER avec une attention particulière portée à la clarté du sub, au punch des percussions et à la cohérence globale.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'REAPER',
          'Sound Design',
          'Drum & Bass',
          'Mixage & Mastering',
          'Synthèse & Basses',
          'Direction Artistique',
        ],
      },
      {
        type: 'image',
        url: '/images/altasechoprojectcover.png',
        caption: 'Visuel du projet Altas Echo.',
      },
      {
        type: 'video',
        url: '/videos/altas-echo-demo.mp4',
        caption: 'Aperçu session / rendu.',
      },
    ],
  },
  {
    id: 'mini-arcade',
    title: 'Mini Arcade',
    description:
      'Mini borne d’arcade connectée équipée d’un ESP32 permettant de jouer avec le système comme manette et embarquant une bande-son dédiée par jeu.',
    coverUrl: '/images/MiniArcadeCover.png',
    audio: {
      ...ARCADE_PLAYLIST[0],
      playlist: ARCADE_PLAYLIST,
    },
    skills: [
      'ESP32',
      'Systèmes Embarqués',
      'Prototypage Hardware',
      'Manette Connectée',
      'Intégration Audio',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Concept & Usage Manette',
        content:
          'Mini arcade connectée articulée autour d’un microcontrôleur ESP32, conçue pour s’interfacer et servir de manette connectée afin de jouer directement sur le système cible.',
      },
      {
        type: 'module',
        title: 'Architecture & Univers Audio',
        content:
          'Intégration matérielle et logicielle autour de l’ESP32 avec une playlist dédiée couvrant le menu ainsi que les différents jeux (Space Invader, Snake, Squash, Tetris).',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'ESP32',
          'Systèmes Embarqués',
          'Prototypage Hardware',
          'Manette Connectée',
          'Intégration Audio',
        ],
      },
      {
        type: 'image',
        url: '/images/MiniArcadeCover.png',
        caption: 'Visuel du projet Mini Arcade.',
      },
    ],
  },
  {
    id: 'swp',
    title: 'Screen Wall Project (SWP)',
    description:
      'Installation visuelle multi-écrans en réseau combinant moniteurs vintage, flux NDI sur Ethernet, visuels 3D réalisés sous Blender et pilotage live avec Resolume.',
    coverUrl: '/images/swpcover.png',
    audio: {
      ...DAFT_PUNK_TRACK,
      playlist: [DAFT_PUNK_TRACK],
    },
    skills: [
      'NDI',
      'Réseau Ethernet',
      'Blender 3D',
      'Resolume',
      'Scénographie / VJing',
      'Linux',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Architecture Multi-Écrans',
        content:
          'Système d’affichage modulaire en réseau orchestrant plusieurs écrans — dont des moniteurs vintage — pour créer un mur d’images vivant dédié au live et à la performance.',
      },
      {
        type: 'module',
        title: 'Pipeline Visuel & Temps Réel',
        content:
          'Création de contenus 3D sous Blender, diffusion des flux vidéo NDI sur réseau Ethernet dédié et déclenchement / composition en direct via Resolume.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'NDI',
          'Réseau Ethernet',
          'Blender 3D',
          'Resolume',
          'Scénographie / VJing',
          'Linux',
        ],
      },
      {
        type: 'image',
        url: '/images/swpcover.png',
        caption: 'Visuel du Screen Wall Project.',
      },
      {
        type: 'video',
        url: '/videos/swp-demo.mp4',
        caption: 'Démo multi-écrans & flux NDI.',
      },
    ],
  },
  {
    id: 'croustracker',
    title: 'CROUS Tracker',
    description:
      'Outil de suivi pratique pensé pour le quotidien étudiant et le suivi des repas / budgets CROUS.',
    coverUrl: '/images/croustrackercover.png',
    audio: {
      ...MODJO_TRACK,
      playlist: [MODJO_TRACK],
    },
    skills: [
      'Conception Produit',
      'Développement Applicatif',
      'Suivi Budgétaire',
      'UX / Ergonomie',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Problématique Étudiante',
        content:
          'Application pensée pour simplifier le suivi quotidien des repas et du budget CROUS de manière claire, rapide et accessible.',
      },
      {
        type: 'module',
        title: 'Organisation & Fonctionnalités',
        content:
          'Structuration des données de consommation et d’utilisation afin d’offrir une visibilité immédiate sur les dépenses et le rythme au fil du mois.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Conception Produit',
          'Développement Applicatif',
          'Suivi Budgétaire',
          'UX / Ergonomie',
        ],
      },
      {
        type: 'image',
        url: '/images/croustrackercover.png',
        caption: 'Aperçu de CROUS Tracker.',
      },
      {
        type: 'video',
        url: '/videos/croustracker-demo.mp4',
        caption: 'Démonstration de l’outil.',
      },
    ],
  },
  {
    id: 'image-vectorisator',
    title: 'Image Vectorisator',
    description:
      'Outil de vectorisation d’images pour passer d’un visuel matriciel à des formes exploitables.',
    coverUrl: '/images/imagevectorisatorcover.png',
    audio: {
      ...BLACK_VEIL_TRACK,
      playlist: [BLACK_VEIL_TRACK],
    },
    skills: [
      'Traitement d’Image',
      'Algorithmique',
      'Géométrie & Tracés',
      'Développement Logiciel',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Du Matriciel au Vectoriel',
        content:
          'Transformation d’images matricielles en tracés et formes vectorielles propres, réutilisables sans perte de netteté quel que soit le facteur d’échelle.',
      },
      {
        type: 'module',
        title: 'Pipeline de Conversion',
        content:
          'Analyse des contrastes, contours et régions d’une image source pour générer une représentation géométrique exploitable dans des workflows graphiques ou techniques.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Traitement d’Image',
          'Algorithmique',
          'Géométrie & Tracés',
          'Développement Logiciel',
        ],
      },
      {
        type: 'image',
        url: '/images/imagevectorisatorcover.png',
        caption: 'Visuel Image Vectorisator.',
      },
      {
        type: 'video',
        url: '/videos/image-vectorisator-demo.mp4',
        caption: 'Avant / après vectorisation.',
      },
    ],
  },
  {
    id: 'leaf',
    title: 'Leaf',
    description:
      'Projet créatif / applicatif autour du végétal et du vivant.',
    coverUrl: '/images/leafcover.png',
    audio: {
      ...AMERIE_TRACK,
      playlist: [AMERIE_TRACK],
    },
    skills: [
      'Design Créatif',
      'Développement Web / Applicatif',
      'Approche Organique',
      'Intégration Visuelle',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Inspiration Végétale',
        content:
          'Projet explorant le rapport au végétal et au vivant à travers une approche à la fois créative et applicative.',
      },
      {
        type: 'module',
        title: 'Mise en Forme & Expérience',
        content:
          'Travail sur l’esthétique, la lisibilité et l’interaction afin de traduire l’univers du projet dans une interface cohérente.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Design Créatif',
          'Développement Web / Applicatif',
          'Approche Organique',
          'Intégration Visuelle',
        ],
      },
      {
        type: 'image',
        url: '/images/leafcover.png',
        caption: 'Visuel du projet Leaf.',
      },
      {
        type: 'video',
        url: '/videos/leaf-demo.mp4',
        caption: 'Présentation visuelle de Leaf.',
      },
    ],
  },
  {
    id: 'struc-calc',
    title: 'StrucCalc',
    description:
      'Projet d’ingénierie dédié au calcul et à l’analyse de structures.',
    coverUrl: '/images/struccalcprojet.png',
    audio: {
      ...CALLEN_TRACK,
      playlist: [CALLEN_TRACK],
    },
    skills: [
      'Calcul de Structures',
      'Modélisation Mathématique',
      'Ingénierie',
      'Développement Technique',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Analyse & Calcul Structurel',
        content:
          'Outil d’ingénierie conçu pour modéliser, calculer et évaluer le comportement de structures soumises à des sollicitations.',
      },
      {
        type: 'module',
        title: 'Rigueur & Restitution des Résultats',
        content:
          'Structuration des paramètres d’entrée, exécution des calculs et mise en forme claire des résultats pour faciliter l’interprétation technique.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Calcul de Structures',
          'Modélisation Mathématique',
          'Ingénierie',
          'Développement Technique',
        ],
      },
      {
        type: 'image',
        url: '/images/struccalcprojet.png',
        caption: 'Aperçu StrucCalc.',
      },
      {
        type: 'video',
        url: '/videos/struccalc-demo.mp4',
        caption: 'Démonstration de calcul de structure.',
      },
    ],
  },
  {
    id: 'vehicle-routing-problem',
    title: 'Vehicle Routing Problem',
    description:
      'Optimisation de tournées et d’itinéraires sous contraintes.',
    coverUrl: '/images/vehiculeroutingproblemecover.png',
    audio: {
      ...JMJ_TRACK,
      playlist: [JMJ_TRACK],
    },
    skills: [
      'Optimisation Combinatoire',
      'Algorithmique',
      'Gestion de Contraintes',
      'Visualisation de Données',
    ],
    blocks: [
      {
        type: 'module',
        title: 'Optimisation Sous Contraintes',
        content:
          'Résolution du problème de tournées de véhicules (VRP) en cherchant à organiser des trajets efficaces tout en respectant les contraintes définies.',
      },
      {
        type: 'module',
        title: 'Modélisation & Visualisation',
        content:
          'Évaluation des itinéraires, comparaison de solutions et visualisation des tournées pour rendre les résultats lisibles et exploitables.',
      },
      {
        type: 'skills',
        title: 'Compétences mobilisées',
        items: [
          'Optimisation Combinatoire',
          'Algorithmique',
          'Gestion de Contraintes',
          'Visualisation de Données',
        ],
      },
      {
        type: 'image',
        url: '/images/vehiculeroutingproblemecover.png',
        caption: 'Visuel Vehicle Routing Problem.',
      },
      {
        type: 'video',
        url: '/videos/vrp-demo.mp4',
        caption: 'Visualisation de l’optimisation de tournées.',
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
// CAMÉRA & BOOMBOX (REPOS + ÉTAT ACTIF)
// ============================================================================
export const CAM_POS = new THREE.Vector3(0, 0.7, 4.5);
export const CAM_TARGET = new THREE.Vector3(-0.15, -0.05, 0);

export const BOOMBOX_POS = new THREE.Vector3(0.2, -2.15, -0.2);
export const BOOMBOX_SCALE = 4.2;

export const BOOMBOX_ACTIVE_POS = new THREE.Vector3(2.35, -0.45, 1.15);
export const BOOMBOX_ACTIVE_SCALE = 4.2;
export const BOOMBOX_SMOOTH_SPEED = 5.2;

// ============================================================================
// JEWEL CASE SÉLECTIONNÉE & OUVERTURE DU CAPOT
// ============================================================================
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
// Décalage local par rapport à cdBasePos pour faire glisser le CD hors de la pochette (ex. vers l'arrière en -Z)
export const CD_SLIDE_OUT_OFFSET = new THREE.Vector3(0, 0, -2.25);

// ============================================================================
// ÉTAPE 2 : COURBE DE BÉZIER (P1 -> P2 -> P3 EN ESPACE MONDE)
// ============================================================================
export const CD_CURVE_START_TIME = CD_SLIDE_START_TIME + CD_SLIDE_DURATION;
export const CD_CURVE_DURATION = 0.9;

// Biais intermédiaire P2 entre P1 et P3 pour sculpter la courbe
export const CD_CURVE_MID_FACTOR = 0.55;
export const CD_CURVE_LIFT_Y = 0.42;

// ============================================================================
// ÉTAPE 3 : RELAIS & INSERTION DANS LA BOOMBOX (REPÈRE LOCAL DE BOOMBOX)
// ============================================================================
export const BOOMBOX_CD_SCALE = 0.12;

// Point d'arrivée P3 sur la boombox (coordonnées locales à boombox)
export const CD_BOOMBOX_DROP_OFFSET = new THREE.Vector3(0.1, 0.25, 0.14);
export const CD_APPROACH_OFFSET = CD_BOOMBOX_DROP_OFFSET;
export const CD_BOOMBOX_APPROACH_OFFSET = new THREE.Vector3(-0.55, 0.25, 0.35);
export const CD_ARRIVE_THRESHOLD = 0.08;

// Point final d'insertion dans la boombox (coordonnées locales à boombox)
export const BOOMBOX_CD_INSERT_OFFSET = new THREE.Vector3(0.1, 0.25, -0.1);
export const CD_BOOMBOX_INSERT_OFFSET = BOOMBOX_CD_INSERT_OFFSET;

// Orientation cible à plat + offset d'axes pour caler les axes Blender / Three.js
export const BOOMBOX_CD_FLAT_ROTATION = new THREE.Euler(Math.PI / 0.001, 0, 1.60);
export const CD_AXIS_OFFSET = new THREE.Euler(0, 0, 0);

// Paramètres conservés pour compatibilité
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