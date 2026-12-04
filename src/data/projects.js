import * as THREE from 'three';

export const CASE_SPACING = 1.1;

const KERNEL_TRACK = {
  title: 'KERNEL',
  artist: 'Altas Echo',
  url: '/audio/KERNEL.wav',
};

const FOLIE_REMIX_TRACK = {
  title: 'À la folie (Remix)',
  artist: 'Altas Echo',
  url: '/audio/Remixalalfolie_vo3 .wav',
};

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
    blocks: [
      {
        type: 'text',
        content:
          'Projet de production électronique et Drum & Bass (neurofunk, jump-up, liquid et fusions hybrides) composé, mixé et masterisé sous REAPER avec un focus sur le sound design, la basse et l’énergie.',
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
    id: 'swp',
    title: 'Screen Wall Project (SWP)',
    description:
      'Installation visuelle multi-écrans en réseau combinant moniteurs vintage, flux NDI sur Ethernet, visuels 3D réalisés sous Blender et pilotage live avec Resolume.',
    coverUrl: '/images/swpcover.png',
    audio: { ...KERNEL_TRACK },
    blocks: [
      {
        type: 'text',
        content:
          'Installation visuelle multi-écrans en réseau combinant moniteurs vintage, flux NDI sur Ethernet, visuels 3D réalisés sous Blender et pilotage live avec Resolume.',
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
    audio: { ...KERNEL_TRACK },
    blocks: [
      {
        type: 'text',
        content:
          'Outil de suivi pratique pensé pour le quotidien étudiant et le suivi des repas / budgets CROUS.',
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
    audio: { ...KERNEL_TRACK },
    blocks: [
      {
        type: 'text',
        content:
          'Outil de vectorisation d’images pour passer d’un visuel matriciel à des formes exploitables.',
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
    audio: { ...KERNEL_TRACK },
    blocks: [
      {
        type: 'text',
        content:
          'Projet créatif / applicatif autour du végétal et du vivant.',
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
    audio: { ...KERNEL_TRACK },
    blocks: [
      {
        type: 'text',
        content:
          'Projet d’ingénierie dédié au calcul et à l’analyse de structures.',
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
    audio: { ...KERNEL_TRACK },
    blocks: [
      {
        type: 'text',
        content:
          'Optimisation de tournées et d’itinéraires sous contraintes.',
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
export const SCROLL_MAX_X = 3.8;
export const SCROLL_MIN_X = -3.8;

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