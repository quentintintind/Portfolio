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

// ============================================================================
// JEWEL CASE SÉLECTIONNÉE & OUVERTURE DU CAPOT
// ============================================================================
export const SELECTED_CASE_POS = new THREE.Vector3(-1.55, -0.08, 1.35);
export const FACE_OFFSET_ANGLE = Math.PI / 2 + Math.PI;

export const CASE_OPEN_AXIS = 'y';
export const CASE_OPEN_ANGLE = -0.5;
export const CASE_CLOSE_AFTER_EJECT_TIME = 0.85; // Referme Case_Front une fois le CD sorti

// ============================================================================
// ÉTAPE 1 : SORTIE DU CD DE LA JEWEL CASE (REPÈRE LOCAL DE LA JEWEL CASE)
// ============================================================================
// Point intermédiaire de sortie (ex. décalage latéral / arrière)
export const CD_STEP_RIGHT_X = 0.15;
export const CD_STEP_BACK_Z = -0.65;

// Durée (en secondes) pour aller de la position base -> point de sortie
export const CD_EJECT_DURATION = 0.4;
export const CD_EJECT_SMOOTH = 18; // Conservé pour compatibilité

// Orientation cible du CD une fois sorti / à plat
export const CD_FLAT_ROTATION = new THREE.Euler(Math.PI / 2, 0, 0);

// ============================================================================
// ÉTAPE 2 & 3 : TRAJET VERS LA BOOMBOX & INSERTION (REPÈRE LOCAL DE BOOMBOX)
// ============================================================================
// Échelle locale du CD enfant de la boombox (ratio ~ cd_monde / BOOMBOX_SCALE)
export const BOOMBOX_CD_SCALE = 0.12;

// Point d'arrivée du relais sur la boombox (coordonnées locales à boombox)
export const CD_BOOMBOX_DROP_OFFSET = new THREE.Vector3(-0.05, 0.06, 0.14);
export const CD_APPROACH_OFFSET = CD_BOOMBOX_DROP_OFFSET;
export const CD_BOOMBOX_APPROACH_OFFSET = new THREE.Vector3(-0.55, 0.35, 0.35);
export const CD_ARRIVE_THRESHOLD = 0.08;

// Durée (en secondes) du trajet constant point de sortie -> point d'arrivée boombox
export const CD_TRAVEL_TO_BOOMBOX_DURATION = 0.55;

// Point final d'insertion dans la boombox (coordonnées locales à boombox)
export const BOOMBOX_CD_INSERT_OFFSET = new THREE.Vector3(0, 0.02, 0.02);
export const CD_BOOMBOX_INSERT_OFFSET = BOOMBOX_CD_INSERT_OFFSET;

// Durée (en secondes) du glissement constant point d'arrivée -> point d'insertion
export const CD_INSERT_DURATION = 0.45;

// Orientation cible à plat + offset d'axes pour caler les axes Blender / Three.js
export const BOOMBOX_CD_FLAT_ROTATION = new THREE.Euler(Math.PI / 2, 0, 0);
export const CD_AXIS_OFFSET = new THREE.Euler(0, 0, 0);

// Paramètres conservés si tu souhaites réactiver une rotation continue plus tard
export const BOOMBOX_CD_SPIN_AXIS = 'x'; // 'x' | 'y' | 'z'
export const BOOMBOX_CD_SPIN_SPEED = 4.5;

// ============================================================================
// SPEAKERS, SCROLL HORIZONTAL & TIMELINE UI
// ============================================================================
export const SPEAKERS_PULSE_DELAY = 0.5;

export const SCROLL_SENSITIVITY = 0.0022;
export const SCROLL_STEP = 1.65;
export const SCROLL_MAX_X = 3.8;
export const SCROLL_MIN_X = -3.8;

export const ANIMATION_COMPLETE_TIME = 1.65; // Déclenchement de l'apparition du panneau projet
export const PLAYER_LOAD_DELAY = 1.8;       // Délai après arrivée/insertion avant affichage du lecteur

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
