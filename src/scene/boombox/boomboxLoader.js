import * as THREE from 'three';
import {
  BOOMBOX_MODEL_URL,
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  BOOMBOX_CD_SCALE,
  BOOMBOX_HITBOX_SIZE,
  BOOMBOX_HITBOX_OFFSET,
  ENABLE_DEBUG_HITBOXES,
} from '../../data/projects.js';
import { logBoomboxHierarchy } from './boomboxInspector.js';
import {
  extractSpeakerRigV2,
  setSpeakerExcursion,
  resetSpeakerExcursion,
} from './speakerRig.js';

export function getBoomboxModelUrl() {
  return BOOMBOX_MODEL_URL || '/models/boombox_v2_sanslight.glb';
}

export function attachBoomboxToState({
  scene,
  state,
  boomboxGltf,
  cdGltf,
}) {
  const boombox = boomboxGltf.scene;
  boombox.scale.setScalar(BOOMBOX_SCALE);
  boombox.position.copy(BOOMBOX_POS);
  scene.add(boombox);

  state.boombox = boombox;
  state.boomboxBaseRotY = boombox.rotation.y;
  state.boomboxDragYaw = 0;

  state.boomboxMesh =
    boombox.getObjectByName('boombox_boombox_0') ||
    boombox.children.find((c) => c.isMesh) ||
    boombox;

  const hitboxGeo = new THREE.BoxGeometry(
    BOOMBOX_HITBOX_SIZE.x,
    BOOMBOX_HITBOX_SIZE.y,
    BOOMBOX_HITBOX_SIZE.z
  );
  const hitboxHelper = new THREE.LineSegments(
    new THREE.EdgesGeometry(hitboxGeo),
    new THREE.LineBasicMaterial({ color: 0x00f0ff })
  );
  hitboxHelper.position.copy(BOOMBOX_HITBOX_OFFSET);
  hitboxHelper.visible = ENABLE_DEBUG_HITBOXES;
  boombox.add(hitboxHelper);
  state.boomboxHitboxHelper = hitboxHelper;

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
    window.__resetSpeakerExcursion = () => resetSpeakerExcursion(speakerRig);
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

  const boomboxCdBoxHelper = new THREE.Box3Helper(state.boomboxCdBox, 0xffaa00);
  boomboxCdBoxHelper.visible = false;
  scene.add(boomboxCdBoxHelper);
  state.boomboxCdBoxHelper = boomboxCdBoxHelper;
}