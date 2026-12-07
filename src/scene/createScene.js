import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  PROJECTS,
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  BOOMBOX_CD_SCALE,
  CAM_POS,
  CAM_TARGET,
  CASE_ROTATION_OFFSET,
} from '../data/projects.js';
import { attachAllSceneAxes } from './debugAxes.js';

function logBoomboxHierarchy(boombox) {
  if (!boombox) {
    console.warn('[Boombox Log] Aucun objet boombox chargé.');
    return;
  }

  boombox.updateWorldMatrix(true, true);

  const summary = {
    totalNodes: 0,
    meshes: [],
    materials: new Map(),
  };

  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();

  boombox.traverse((node) => {
    summary.totalNodes += 1;
    node.matrixWorld.decompose(pos, quat, scale);

    if (node.isMesh) {
      const mats = Array.isArray(node.material)
        ? node.material
        : [node.material];
      const matNames = mats.filter(Boolean).map((m) => {
        if (!summary.materials.has(m.uuid)) {
          summary.materials.set(m.uuid, {
            name: m.name || '(sans nom)',
            type: m.type,
            emissive: m.emissive ? `#${m.emissive.getHexString()}` : null,
            emissiveIntensity: m.emissiveIntensity ?? null,
            hasMap: Boolean(m.map),
            hasEmissiveMap: Boolean(m.emissiveMap),
          });
        }
        return m.name || '(sans nom)';
      });

      summary.meshes.push({
        name: node.name || '(mesh sans nom)',
        parent: node.parent?.name || '(root)',
        materials: matNames,
        localPos: node.position.toArray().map((n) => Number(n.toFixed(3))),
        worldScale: scale.toArray().map((n) => Number(n.toFixed(3))),
      });
    }
  });

  console.group('[Boombox Log] Inspection de boombox.glb');
  console.log('Nombre total de nœuds :', summary.totalNodes);
  console.table(summary.meshes);
  console.log('Matériaux détectés :', Array.from(summary.materials.values()));
  console.groupEnd();
}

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
    scene,
    boombox: null,
    boomboxCd: null,
    speakers: null,
    speakersBaseScale: null,
    hoveredItem: null,
    casesGroup,
    scrollTargetX: 0,
  };

  Promise.all([
    gltfLoader.loadAsync('/models/boombox.glb'),
    gltfLoader.loadAsync('/models/jewel-case.glb'),
    gltfLoader.loadAsync('/models/cd.glb'),
  ])
    .then(([boomboxGltf, caseGltf, cdGltf]) => {
      // 1. Boombox
      const boombox = boomboxGltf.scene;
      boombox.scale.setScalar(BOOMBOX_SCALE);
      boombox.position.copy(BOOMBOX_POS);
      scene.add(boombox);
      state.boombox = boombox;

      logBoomboxHierarchy(boombox);

      const speakersMesh = boombox.getObjectByName('boombox_boombox_speakers_0');
      state.speakers = speakersMesh || null;
      if (speakersMesh) {
        state.speakersBaseScale = speakersMesh.scale.clone();
      }

      // 2. CD dédié à la boombox (enfant direct de boombox)
      const boomboxCd = cdGltf.scene.clone();
      boomboxCd.visible = false;
      boomboxCd.scale.setScalar(BOOMBOX_CD_SCALE);
      boombox.add(boomboxCd);
      state.boomboxCd = boomboxCd;

      // 3. Jewel cases + CDs individuels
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

        // Groupe pivot centré sur la position de la case
        const casePivot = new THREE.Group();
        casePivot.position.copy(basePos);
        casePivot.rotation.set(0, 0, 0);
        casePivot.scale.setScalar(baseCaseScale);

        // Offset interne pour recentrer l'axe de rotation du modèle glTF
        jewelCase.position.copy(CASE_ROTATION_OFFSET);
        jewelCase.rotation.set(0, 0, 0);
        jewelCase.scale.setScalar(1);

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
        casePivot.add(jewelCase);
        casesGroup.add(casePivot);

        const dirToCam = new THREE.Vector3()
          .subVectors(camera.position, basePos)
          .normalize();
        const hoverPos = basePos.clone().addScaledVector(dirToCam, 0.85);

        const itemData = {
          project,
          casePivot,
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

      // Attache les axes locaux sur la scène et chaque objet après le chargement complet
      //attachAllSceneAxes(scene, { size: 0.35, logObjects: true });
    })
    .catch((error) =>
      console.error('Erreur chargement boombox / CD / boîtier :', error)
    );

  return {
    scene,
    camera,
    items,
    clickableMeshes,
    state,
  };
}