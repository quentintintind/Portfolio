import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  PROJECTS,
  CAM_POS,
  CAM_TARGET,
  ENABLE_DEBUG_AXES,
  ENABLE_DEBUG_HITBOXES,
} from '../data/projects.js';
import { attachAllSceneAxes } from './debug/debugAxes.js';
import { createCoverBackground } from './background/coverBackground.js';
import {
  getBoomboxModelUrl,
  attachBoomboxToState,
} from './boombox/boomboxLoader.js';
import { buildProjectCases } from './cases/caseFactory.js';

export function createPortfolioScene() {
  const scene = new THREE.Scene();
  scene.background = null;

  const textureLoader = new THREE.TextureLoader();
  const background = createCoverBackground(
    textureLoader,
    '/images/background.png',
    { scale: 1 }
  );

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  camera.position.copy(CAM_POS);
  camera.lookAt(CAM_TARGET);

  scene.add(new THREE.AmbientLight(0xffffff, 2.0));
  const dirLight = new THREE.DirectionalLight(0x00f0ff, 3.2);
  dirLight.position.set(4, 5, 5);
  scene.add(dirLight);

  const casesGroup = new THREE.Group();
  scene.add(casesGroup);

  const gltfLoader = new GLTFLoader();
  const items = [];
  const clickableMeshes = [];

  const state = {
    scene,
    background,
    boombox: null,
    boomboxMesh: null,
    boomboxBaseRotY: 0,
    boomboxDragYaw: 0,
    boomboxCd: null,
    boomboxCdBox: new THREE.Box3(),
    boomboxCdBoxHelper: null,
    boomboxHitboxHelper: null,
    boomboxChildren: [],
    boomboxByName: {},
    speakerRig: null,
    speakers: null,
    speakersBaseScale: null,
    hoveredItem: null,
    casesGroup,
    scrollTargetX: 0,
    debugHitboxes: ENABLE_DEBUG_HITBOXES,
  };

  Promise.all([
    gltfLoader.loadAsync(getBoomboxModelUrl()),
    gltfLoader.loadAsync('/models/jewel-case.glb'),
    gltfLoader.loadAsync('/models/cd.glb'),
  ])
    .then(([boomboxGltf, caseGltf, cdGltf]) => {
      attachBoomboxToState({ scene, state, boomboxGltf, cdGltf });

      const built = buildProjectCases({
        projects: PROJECTS,
        caseGltf,
        cdGltf,
        textureLoader,
        camera,
        casesGroup,
      });
      items.push(...built.items);
      clickableMeshes.push(...built.clickableMeshes);

      if (ENABLE_DEBUG_AXES) {
        attachAllSceneAxes(scene, { size: 0.35, logObjects: true });
      }
    })
    .catch((error) =>
      console.error('Erreur chargement boombox / CD / boîtier :', error)
    );

  return {
    scene,
    camera,
    background,
    items,
    clickableMeshes,
    state,
  };
}