import * as THREE from 'three';
import {
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  BOOMBOX_ACTIVE_POS,
  BOOMBOX_ACTIVE_SCALE,
  BOOMBOX_CD_SCALE,
  BOOMBOX_HITBOX_SIZE,
  BOOMBOX_HITBOX_OFFSET,
  CD_BOOMBOX_DROP_OFFSET,
  ENABLE_DEBUG_HITBOXES,
} from '../../data/projects.js';
import { lerpAngle } from '../core/math.js';

const HIDE_BOOMBOX_CD_ON_CHASSIS_HIT = true;

export function updateBoombox(
  activeState,
  hasAnySelected,
  boomboxSmooth,
  cdTargetEuler
) {
  if (activeState?.boombox) {
    const targetPos = hasAnySelected ? BOOMBOX_ACTIVE_POS : BOOMBOX_POS;
    const targetScale = hasAnySelected ? BOOMBOX_ACTIVE_SCALE : BOOMBOX_SCALE;
    const baseRotY = activeState.boomboxBaseRotY ?? 0;
    const dragYaw = activeState.boomboxDragYaw ?? 0;

    activeState.boombox.position.lerp(targetPos, boomboxSmooth);
    activeState.boombox.scale.setScalar(
      THREE.MathUtils.lerp(activeState.boombox.scale.x, targetScale, boomboxSmooth)
    );
    activeState.boombox.rotation.y = lerpAngle(
      activeState.boombox.rotation.y,
      baseRotY + dragYaw,
      boomboxSmooth
    );
    activeState.boombox.updateWorldMatrix(true, true);
  }

  if (!hasAnySelected && activeState?.boomboxCd) {
    activeState.boomboxCd.visible = false;
    activeState.boomboxCd.scale.setScalar(BOOMBOX_CD_SCALE);
    activeState.boomboxCd.position.copy(CD_BOOMBOX_DROP_OFFSET);
    activeState.boomboxCd.rotation.copy(cdTargetEuler);
  }
}

export function updateBoomboxAndCdHitbox({
  activeState,
  hasAnySelected,
  anyHandedOff,
  elapsed,
  activeId,
  scratch,
  debugState,
}) {
  const showDebug = Boolean(activeState?.debugHitboxes ?? ENABLE_DEBUG_HITBOXES);
  const boombox = activeState?.boombox;
  const boomboxCd = activeState?.boomboxCd;

  if (activeState?.boomboxHitboxHelper) {
    activeState.boomboxHitboxHelper.visible = showDebug && Boolean(boombox);
  }

  if (!boombox || !boomboxCd) {
    return { insideChassis: false, reason: 'missing_boombox_or_cd' };
  }

  boombox.updateWorldMatrix(true, false);
  scratch.obbHalfSize.set(
    BOOMBOX_HITBOX_SIZE.x * boombox.scale.x * 0.5,
    BOOMBOX_HITBOX_SIZE.y * boombox.scale.y * 0.5,
    BOOMBOX_HITBOX_SIZE.z * boombox.scale.z * 0.5
  );
  scratch.obbWorldCenter
    .copy(BOOMBOX_HITBOX_OFFSET)
    .applyMatrix4(boombox.matrixWorld);

  scratch.chassisObb.center.copy(scratch.obbWorldCenter);
  scratch.chassisObb.halfSize.copy(scratch.obbHalfSize);
  scratch.chassisObb.rotation.setFromMatrix4(boombox.matrixWorld);

  let insideChassis = false;
  let reason = 'idle_not_handed_off';

  if (!hasAnySelected) {
    reason = 'no_selected_project';
    boomboxCd.visible = false;
  } else if (!anyHandedOff) {
    reason = 'waiting_bezier_handoff';
    boomboxCd.visible = false;
  } else {
    boomboxCd.visible = true;
    reason = 'handed_off_visible';

    boomboxCd.updateWorldMatrix(true, true);
    activeState.boomboxCdBox.setFromObject(boomboxCd);
    if (!activeState.boomboxCdBox.isEmpty()) {
      insideChassis = scratch.chassisObb.intersectsBox3(activeState.boomboxCdBox);
      if (HIDE_BOOMBOX_CD_ON_CHASSIS_HIT && insideChassis) {
        boomboxCd.visible = false;
        reason = 'hidden_by_chassis_obb_hit';
      }
    }
  }

  if (activeState.boomboxCdBoxHelper) {
    const showCdHelper = showDebug && boomboxCd.visible;
    activeState.boomboxCdBoxHelper.visible = showCdHelper;
    if (showCdHelper) {
      activeState.boomboxCdBoxHelper.material.color.setHex(
        insideChassis ? 0xff2a55 : 0xffaa00
      );
    }
  }

  const logsEnabled =
    showDebug || (typeof window !== 'undefined' && window.__DEBUG_CD_LOGS);

  if (logsEnabled && elapsed - debugState.lastDebugLogTime >= 0.5) {
    debugState.lastDebugLogTime = elapsed;
    activeState.boomboxCdBox.getCenter(scratch.cdCenter);
    activeState.boomboxCdBox.getSize(scratch.cdSize);

    console.log('[CD Debug]', {
      activeId,
      boomboxCdVisible: boomboxCd.visible,
      insideChassis,
      reason,
      obbCenter: scratch.chassisObb.center.toArray().map((n) => Number(n.toFixed(3))),
      obbHalfSize: scratch.chassisObb.halfSize
        .toArray()
        .map((n) => Number(n.toFixed(3))),
      cdCenter: scratch.cdCenter.toArray().map((n) => Number(n.toFixed(3))),
      cdSize: scratch.cdSize.toArray().map((n) => Number(n.toFixed(3))),
    });
  }

  return { insideChassis, reason };
}
