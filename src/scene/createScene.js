import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  PROJECTS,
  BOOMBOX_MODEL_URL,
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  BOOMBOX_CD_SCALE,
  BOOMBOX_HITBOX_SIZE,
  BOOMBOX_HITBOX_OFFSET,
  CAM_POS,
  CAM_TARGET,
  CASE_ROTATION_OFFSET,
  ENABLE_DEBUG_AXES,
  ENABLE_DEBUG_HITBOXES,
} from '../data/projects.js';
import { attachAllSceneAxes } from './debugAxes.js';

function logBoomboxHierarchy(boombox) {
  if (!boombox) {
    console.warn('[Boombox Log] Aucun objet boombox chargé.');
    return { children: [], byName: {} };
  }

  boombox.updateWorldMatrix(true, true);

  const summary = {
    totalNodes: 0,
    meshes: [],
    materials: new Map(),
    byName: {},
  };

  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();

  boombox.traverse((node) => {
    summary.totalNodes += 1;
    if (node.name) {
      summary.byName[node.name] = node;
    }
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

  const directChildren = boombox.children.map((child) => ({
    name: child.name || '(sans nom)',
    type: child.type,
    childrenCount: child.children.length,
  }));

  console.group('[Boombox Log] Inspection de boombox_v2_sanslight.glb');
  console.log('Nombre total de nœuds :', summary.totalNodes);
  console.log('Enfants directs :', directChildren);
  console.table(summary.meshes);
  console.log('Matériaux détectés :', Array.from(summary.materials.values()));
  console.groupEnd();

  return {
    children: directChildren,
    byName: summary.byName,
  };
}

function extractSpeakerRigV2(boombox, animations = []) {
  const getSide = (unitName, coneName, capName) => {
    const unit = boombox.getObjectByName(unitName) || null;
    const cone = boombox.getObjectByName(coneName) || null;
    const dustcap = boombox.getObjectByName(capName) || null;

    const morphNames = cone?.morphTargetDictionary
      ? Object.keys(cone.morphTargetDictionary)
      : [];

    return {
      unit,
      cone,
      dustcap,
      baseConePos: cone ? cone.position.clone() : null,
      baseCapPos: dustcap ? dustcap.position.clone() : null,
      baseMorph: cone?.morphTargetInfluences
        ? Array.from(cone.morphTargetInfluences)
        : [],
      morphNames,
    };
  };

  return {
    L: getSide('speaker_unit_L', 'spk_cone_L', 'spk_dustcap_L'),
    R: getSide('speaker_unit_R', 'spk_cone_L001', 'spk_dustcap_L001'),
    clipNames: animations.map((a) => a.name),
  };
}

export function setSpeakerExcursion(rig, excursion = 0, axis = 'z') {
  if (!rig) return;

  ['L', 'R'].forEach((side) => {
    const s = rig[side];
    if (!s?.cone) return;

    if (s.cone.morphTargetInfluences && s.morphNames.length > 0) {
      s.cone.morphTargetInfluences[0] = excursion;
      if (
        s.dustcap?.morphTargetInfluences &&
        s.dustcap.morphTargetInfluences.length > 0
      ) {
        s.dustcap.morphTargetInfluences[0] = excursion;
      }
      return;
    }

    if (s.baseConePos) {
      s.cone.position.copy(s.baseConePos);
      s.cone.position[axis] += excursion;
    }

    if (s.dustcap && s.baseCapPos) {
      const isChildOfCone = s.dustcap.parent === s.cone;
      s.dustcap.position.copy(s.baseCapPos);
      if (!isChildOfCone) {
        s.dustcap.position[axis] += excursion;
      }
    }
  });
}

export function resetSpeakerExcursion(rig) {
  if (!rig) return;

  ['L', 'R'].forEach((side) => {
    const s = rig[side];
    if (!s) return;

    if (s.cone && s.baseConePos) {
      s.cone.position.copy(s.baseConePos);
    }
    if (s.cone?.morphTargetInfluences && s.baseMorph.length > 0) {
      s.baseMorph.forEach((val, idx) => {
        s.cone.morphTargetInfluences[idx] = val;
      });
    }
    if (s.dustcap && s.baseCapPos) {
      s.dustcap.position.copy(s.baseCapPos);
    }
  });
}

function createCoverBackground(
  textureLoader,
  textureUrl,
  { scale = 1, clearColor = 0x000000 } = {}
) {
  const uniforms = {
    uMap: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uImageResolution: { value: new THREE.Vector2(1, 1) },
    uScale: { value: scale },
    uClearColor: { value: new THREE.Color(clearColor) },
  };

  const bgScene = new THREE.Scene();
  const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const bgMaterial = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uResolution;
      uniform vec2 uImageResolution;
      uniform float uScale;
      uniform vec3 uClearColor;
      varying vec2 vUv;

      void main() {
        float screenAspect = uResolution.x / max(uResolution.y, 1.0);
        float imageAspect = uImageResolution.x / max(uImageResolution.y, 1.0);

        vec2 ratio = vec2(
          min(screenAspect / imageAspect, 1.0),
          min(imageAspect / screenAspect, 1.0)
        );

        vec2 uv = (vUv - 0.5) * ratio / max(uScale, 0.0001) + 0.5;

        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          gl_FragColor = vec4(uClearColor, 1.0);
          return;
        }

        gl_FragColor = texture2D(uMap, uv);
      }
    `,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMaterial);
  bgScene.add(quad);

  const bgTexture = textureLoader.load(textureUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    uniforms.uMap.value = tex;
    const img = tex.image;
    if (img?.width && img?.height) {
      uniforms.uImageResolution.value.set(img.width, img.height);
    }
  });
  bgTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    bgScene,
    bgCamera,
    uniforms,
    resize(width, height) {
      uniforms.uResolution.value.set(Math.max(width, 1), Math.max(height, 1));
    },
    render(renderer, scene, camera) {
      const prevAutoClear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.render(scene, camera);
      renderer.autoClear = prevAutoClear;
    },
  };
}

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

  const boomboxUrl = BOOMBOX_MODEL_URL || '/models/boombox_v2_sanslight.glb';

  Promise.all([
    gltfLoader.loadAsync(boomboxUrl),
    gltfLoader.loadAsync('/models/jewel-case.glb'),
    gltfLoader.loadAsync('/models/cd.glb'),
  ])
    .then(([boomboxGltf, caseGltf, cdGltf]) => {
      const boombox = boomboxGltf.scene;
      boombox.scale.setScalar(BOOMBOX_SCALE);
      boombox.position.copy(BOOMBOX_POS);
      scene.add(boombox);
      state.boombox = boombox;
      state.boomboxBaseRotY = boombox.rotation.y;
      state.boomboxDragYaw = 0;

      const boomboxMesh =
        boombox.getObjectByName('boombox_boombox_0') ||
        boombox.children.find((c) => c.isMesh) ||
        boombox;
      state.boomboxMesh = boomboxMesh;

      // Hitbox filaire locale attachée à boombox : suit rotation/position/scale sans AABB gonflée
      const boomboxHitboxGeo = new THREE.BoxGeometry(
        BOOMBOX_HITBOX_SIZE.x,
        BOOMBOX_HITBOX_SIZE.y,
        BOOMBOX_HITBOX_SIZE.z
      );
      const boomboxHitboxHelper = new THREE.LineSegments(
        new THREE.EdgesGeometry(boomboxHitboxGeo),
        new THREE.LineBasicMaterial({ color: 0x00f0ff })
      );
      boomboxHitboxHelper.position.copy(BOOMBOX_HITBOX_OFFSET);
      boomboxHitboxHelper.visible = ENABLE_DEBUG_HITBOXES;
      boombox.add(boomboxHitboxHelper);
      state.boomboxHitboxHelper = boomboxHitboxHelper;

      boombox.traverse((child) => {
        if (child.isMesh) {
          child.userData.isBoombox = true;
        }
      });

      const info = logBoomboxHierarchy(boombox);
      state.boomboxChildren = info.children;
      state.boomboxByName = info.byName;

      const speakerRig = extractSpeakerRigV2(boombox, boomboxGltf.animations);
      state.speakerRig = speakerRig;

      if (typeof window !== 'undefined') {
        window.__boomboxRig = speakerRig;
        window.__setSpeakerExcursion = (amount, axis = 'z') =>
          setSpeakerExcursion(speakerRig, amount, axis);
        window.__resetSpeakerExcursion = () =>
          resetSpeakerExcursion(speakerRig);
      }

      const speakersMesh =
        speakerRig.L.unit ||
        boombox.getObjectByName('speaker_unit_L') ||
        boombox.getObjectByName('boombox_boombox_speakers_0') ||
        null;
      state.speakers = speakersMesh;
      if (speakersMesh) {
        state.speakersBaseScale = speakersMesh.scale.clone();
      }

      const boomboxCd = cdGltf.scene.clone();
      boomboxCd.visible = false;
      boomboxCd.scale.setScalar(BOOMBOX_CD_SCALE);
      boombox.add(boomboxCd);
      state.boomboxCd = boomboxCd;

      const boomboxCdBoxHelper = new THREE.Box3Helper(
        state.boomboxCdBox,
        0xffaa00
      );
      boomboxCdBoxHelper.visible = false;
      scene.add(boomboxCdBoxHelper);
      state.boomboxCdBoxHelper = boomboxCdBoxHelper;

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

        const casePivot = new THREE.Group();
        casePivot.position.copy(basePos);
        casePivot.rotation.set(0, 0, 0);
        casePivot.scale.setScalar(baseCaseScale);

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