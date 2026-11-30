import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  PROJECTS,
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  CAM_POS,
  CAM_TARGET,
} from '../data/projects.js';

export function createPortfolioScene() {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  camera.position.copy(CAM_POS);
  camera.lookAt(CAM_TARGET);

  scene.add(new THREE.AmbientLight(0xffffff, 2.0));
  const dirLight = new THREE.DirectionalLight(0x00f0ff, 3.2);
  dirLight.position.set(4, 5, 5);
  scene.add(dirLight);

  // Groupe parent contenant toutes les jewel cases alignées
  const casesGroup = new THREE.Group();
  scene.add(casesGroup);

  const gltfLoader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();

  const items = [];
  const clickableMeshes = [];

  const state = {
    boombox: null,
    boomboxCd: null,
    speakers: null,
    speakersBaseScale: null,
    hoveredItem: null,
    casesGroup,
    scrollTargetX: 0,
  };

  gltfLoader.load(
    '/models/boombox.glb',
    (gltf) => {
      const boombox = gltf.scene;
      boombox.scale.setScalar(BOOMBOX_SCALE);
      boombox.position.copy(BOOMBOX_POS);
      scene.add(boombox);
      state.boombox = boombox;

      const speakersMesh = boombox.getObjectByName('boombox_boombox_speakers_0');
      state.speakers = speakersMesh || null;
      if (speakersMesh) {
        state.speakersBaseScale = speakersMesh.scale.clone();
      }
    },
    undefined,
    (error) => console.error('Erreur chargement boombox :', error)
  );

  Promise.all([
    gltfLoader.loadAsync('/models/jewel-case.glb'),
    gltfLoader.loadAsync('/models/cd.glb'),
  ])
    .then(([caseGltf, cdGltf]) => {
      // CD dédié à la boombox
      if (state.boombox && !state.boomboxCd) {
        const boomboxCd = cdGltf.scene.clone();
        boomboxCd.visible = false;
        boomboxCd.scale.setScalar(0.45);
        state.boombox.add(boomboxCd);
        state.boomboxCd = boomboxCd;
      }

      PROJECTS.forEach((project) => {
        const jewelCase = caseGltf.scene.clone();
        const cd = cdGltf.scene.clone();
        const caseFront = jewelCase.getObjectByName('Case_Front') || null;
        const caseFrontBaseRot = caseFront
          ? {
              x: caseFront.rotation.x,
              y: caseFront.rotation.y,
              z: caseFront.rotation.z,
            }
          : { x: 0, y: 0, z: 0 };

        const baseX = project.x ?? 0;
        const basePos = new THREE.Vector3(baseX, 0, 0);
        const bgPos = new THREE.Vector3(baseX, -0.1, -1.35);
        const baseCaseScale = 0.5;

        jewelCase.scale.setScalar(baseCaseScale);
        jewelCase.position.copy(basePos);
        jewelCase.rotation.set(0, 0, 0);

        const cdBasePos = new THREE.Vector3(0, -0.05, -0.02);
        cd.position.copy(cdBasePos);
        cd.rotation.set(0, 0, 0);
        cd.scale.setScalar(1);

        if (project.coverUrl) {
          const coverTexture = textureLoader.load(project.coverUrl);
          coverTexture.colorSpace = THREE.SRGBColorSpace;
          coverTexture.flipY = false;

          jewelCase.traverse((child) => {
            if (
              child.isMesh &&
              child.material &&
              (child.material.name === 'Mat_CoverFront' ||
                child.material.name.toLowerCase().includes('cover'))
            ) {
              child.material = child.material.clone();
              child.material.map = coverTexture;
              child.material.needsUpdate = true;
            }
          });
        }

        jewelCase.add(cd);
        casesGroup.add(jewelCase);

        const dirToCam = new THREE.Vector3()
          .subVectors(camera.position, basePos)
          .normalize();
        const hoverPos = basePos.clone().addScaledVector(dirToCam, 0.85);

        const itemData = {
          project,
          jewelCase,
          cd,
          cdBasePos,
          caseFront,
          caseFrontBaseRot,
          basePos,
          hoverPos,
          bgPos,
          baseCaseScale,
          hovered: false,
          selectElapsed: 0,
          cdArrivedAt: null,
          cdHandedOff: false,
        };

        jewelCase.traverse((child) => {
          if (child.isMesh) {
            child.userData.itemData = itemData;
            clickableMeshes.push(child);
          }
        });

        items.push(itemData);
      });
    })
    .catch((error) => console.error('Erreur chargement CD / boîtier :', error));

  return {
    scene,
    camera,
    items,
    clickableMeshes,
    state,
  };
}
