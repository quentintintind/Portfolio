import * as THREE from 'three';
import {
  SCROLL_MIN_X,
  SCROLL_MAX_X,
  SELECTED_CASE_POS,
  FACE_OFFSET_ANGLE,
  CASE_OPEN_AXIS,
  CASE_OPEN_ANGLE,
  CASE_OPEN_DELAY,
  CASE_CLOSE_AFTER_EJECT_TIME,
  CD_SLIDE_START_TIME,
  CD_SLIDE_DURATION,
  CD_SLIDE_OUT_OFFSET,
  CD_CURVE_START_TIME,
  CD_CURVE_DURATION,
  CD_CURVE_MID_FACTOR,
  CD_CURVE_LIFT_Y,
  CD_BOOMBOX_DROP_OFFSET,
  BOOMBOX_CD_SCALE,
  BOOMBOX_CD_INSERT_OFFSET,
  ANIMATION_COMPLETE_TIME,
  PLAYER_LOAD_DELAY,
} from '../../data/projects.js';
import { easeInOutCubic, lerpAngle, lerpEuler } from '../core/math.js';

export function createScrollUpdater(onScrollStateChange) {
  let lastCanLeft = null;
  let lastCanRight = null;
  const eps = 0.04;

  return function updateScroll(activeState, smooth) {
    if (!activeState?.casesGroup) return;

    activeState.scrollTargetX = THREE.MathUtils.clamp(
      activeState.scrollTargetX,
      SCROLL_MIN_X,
      SCROLL_MAX_X
    );
    activeState.casesGroup.position.x = THREE.MathUtils.lerp(
      activeState.casesGroup.position.x,
      activeState.scrollTargetX,
      smooth
    );
    activeState.casesGroup.updateWorldMatrix(true, true);

    if (typeof onScrollStateChange === 'function') {
      const currentX = activeState.casesGroup.position.x;
      const canScrollLeft = currentX < SCROLL_MAX_X - eps;
      const canScrollRight = currentX > SCROLL_MIN_X + eps;

      if (canScrollLeft !== lastCanLeft || canScrollRight !== lastCanRight) {
        lastCanLeft = canScrollLeft;
        lastCanRight = canScrollRight;
        onScrollStateChange({ canScrollLeft, canScrollRight });
      }
    }
  };
}

export function updateCasesAndCds({
  items,
  activeId,
  hasAnySelected,
  activeState,
  targetScene,
  targetCasesGroup,
  camera,
  delta,
  elapsed,
  smooth,
  ejectSmooth,
  scratch,
  cdTargetEuler,
  targetQuat,
}) {
  let shouldPulseSpeakers = false;
  let panelReady = false;
  let playerReady = false;

  for (const item of items) {
    const isSelected = activeId === item.project.id;
    const hasOtherSelected = hasAnySelected && !isSelected;

    if (isSelected) {
      if (item.jewelCase.parent !== targetScene) {
        targetScene.attach(item.jewelCase);
      }
      item.selectElapsed += delta;
    } else {
      if (targetCasesGroup && item.jewelCase.parent !== targetCasesGroup) {
        targetCasesGroup.attach(item.jewelCase);
      }
      item.selectElapsed = 0;
      item.cdArrivedAt = null;
      item.cdHandedOff = false;
      item.cdStartQuat = null;
      item.slideOriginLocal = null;
    }

    let targetPos = item.basePos;
    let targetScale = item.baseCaseScale;

    if (isSelected) {
      targetPos = SELECTED_CASE_POS;
      targetScale = item.baseCaseScale * 1.25;
    } else if (hasOtherSelected) {
      targetPos = item.bgPos;
      targetScale = item.baseCaseScale * 0.78;
    } else if (item.hovered) {
      targetPos = item.hoverPos;
      targetScale = item.baseCaseScale * 1.15;
    }

    const bobOffsetY = !isSelected
      ? Math.sin(elapsed * item.bobSpeed + item.bobPhase) * item.bobAmplitude
      : 0;

    item.jewelCase.position.x = THREE.MathUtils.lerp(
      item.jewelCase.position.x,
      targetPos.x,
      smooth
    );
    item.jewelCase.position.y = THREE.MathUtils.lerp(
      item.jewelCase.position.y,
      targetPos.y + bobOffsetY,
      smooth
    );
    item.jewelCase.position.z = THREE.MathUtils.lerp(
      item.jewelCase.position.z,
      targetPos.z,
      smooth
    );

    item.jewelCase.scale.setScalar(
      THREE.MathUtils.lerp(item.jewelCase.scale.x, targetScale, smooth)
    );
    item.jewelCase.rotation.x = lerpAngle(item.jewelCase.rotation.x, 0, smooth);
    item.jewelCase.rotation.z = lerpAngle(item.jewelCase.rotation.z, 0, smooth);

    if (item.hovered || isSelected) {
      item.jewelCase.updateWorldMatrix(true, false);
      scratch.worldCasePos.setFromMatrixPosition(item.jewelCase.matrixWorld);
      const targetYaw =
        Math.atan2(
          camera.position.x - scratch.worldCasePos.x,
          camera.position.z - scratch.worldCasePos.z
        ) + FACE_OFFSET_ANGLE;
      item.jewelCase.rotation.y = lerpAngle(
        item.jewelCase.rotation.y,
        targetYaw,
        smooth
      );
    } else {
      item.jewelCase.rotation.y += 0.7 * delta;
    }

    item.jewelCase.updateWorldMatrix(true, true);

    const t = item.selectElapsed;

    if (item.caseFront) {
      const shouldOpenFront =
        isSelected && t >= CASE_OPEN_DELAY && t < CASE_CLOSE_AFTER_EJECT_TIME;
      scratch.frontTargetRot.set(
        item.caseFrontBaseRot.x +
          (CASE_OPEN_AXIS === 'x' && shouldOpenFront ? CASE_OPEN_ANGLE : 0),
        item.caseFrontBaseRot.y +
          (CASE_OPEN_AXIS === 'y' && shouldOpenFront ? CASE_OPEN_ANGLE : 0),
        item.caseFrontBaseRot.z +
          (CASE_OPEN_AXIS === 'z' && shouldOpenFront ? CASE_OPEN_ANGLE : 0)
      );
      lerpEuler(item.caseFront, scratch.frontTargetRot, smooth);
    }

    if (isSelected) {
      if (t >= ANIMATION_COMPLETE_TIME) {
        panelReady = true;
      }

      if (!item.cdHandedOff) {
        if (item.cd) item.cd.visible = true;

        if (t < CD_CURVE_START_TIME) {
          if (item.cd && item.cd.parent !== item.jewelCase) {
            item.jewelCase.attach(item.cd);
          }
          if (item.cd) {
            item.cd.scale.setScalar(1);
            if (t < CD_SLIDE_START_TIME) {
              item.cd.position.lerp(item.cdBasePos, smooth);
              lerpEuler(item.cd, scratch.zeroRot, smooth);
            } else {
              if (!item.slideOriginLocal) {
                item.slideOriginLocal = item.cd.position.clone();
              }
              const slideU = easeInOutCubic(
                THREE.MathUtils.clamp(
                  (t - CD_SLIDE_START_TIME) / CD_SLIDE_DURATION,
                  0,
                  1
                )
              );
              scratch.slideTargetLocal.set(
                item.cdBasePos.x + CD_SLIDE_OUT_OFFSET.x,
                item.cdBasePos.y + CD_SLIDE_OUT_OFFSET.y,
                item.cdBasePos.z + CD_SLIDE_OUT_OFFSET.z
              );
              item.cd.position.lerpVectors(
                item.slideOriginLocal,
                scratch.slideTargetLocal,
                slideU
              );
              lerpEuler(item.cd, scratch.zeroRot, smooth);
            }
          }
        } else if (activeState?.boombox && item.cd) {
          if (item.cd.parent !== targetScene) {
            targetScene.attach(item.cd);
            item.cdStartQuat = item.cd.quaternion.clone();
          }

          const rawU = THREE.MathUtils.clamp(
            (t - CD_CURVE_START_TIME) / CD_CURVE_DURATION,
            0,
            1
          );
          const u = easeInOutCubic(rawU);

          scratch.p1
            .set(
              item.cdBasePos.x + CD_SLIDE_OUT_OFFSET.x,
              item.cdBasePos.y + CD_SLIDE_OUT_OFFSET.y,
              item.cdBasePos.z + CD_SLIDE_OUT_OFFSET.z
            )
            .applyMatrix4(item.jewelCase.matrixWorld);

          scratch.p3
            .copy(CD_BOOMBOX_DROP_OFFSET)
            .applyMatrix4(activeState.boombox.matrixWorld);

          scratch.p2.lerpVectors(scratch.p1, scratch.p3, CD_CURVE_MID_FACTOR);
          scratch.p2.y += CD_CURVE_LIFT_Y;

          const oneMinusU = 1 - u;
          scratch.bezierPoint
            .set(0, 0, 0)
            .addScaledVector(scratch.p1, oneMinusU * oneMinusU)
            .addScaledVector(scratch.p2, 2 * oneMinusU * u)
            .addScaledVector(scratch.p3, u * u);

          item.cd.position.copy(scratch.bezierPoint);

          scratch.startQuat.copy(item.cdStartQuat || item.cd.quaternion);
          item.cd.quaternion.slerpQuaternions(
            scratch.startQuat,
            targetQuat,
            u
          );

          if (rawU >= 1) {
            item.cdHandedOff = true;
            item.cd.visible = false;
            item.cdArrivedAt = t;

            if (activeState.boomboxCd) {
              activeState.boomboxCd.visible = true;
              activeState.boomboxCd.scale.setScalar(BOOMBOX_CD_SCALE);
              activeState.boomboxCd.position.copy(CD_BOOMBOX_DROP_OFFSET);
              activeState.boomboxCd.rotation.copy(cdTargetEuler);
            }
          }
        }
      } else {
        if (item.cdArrivedAt === null) {
          item.cdArrivedAt = t;
        }

        if (activeState?.boomboxCd) {
          activeState.boomboxCd.scale.setScalar(BOOMBOX_CD_SCALE);
          scratch.boomboxCdTargetLocal.copy(BOOMBOX_CD_INSERT_OFFSET);
          activeState.boomboxCd.position.lerp(
            scratch.boomboxCdTargetLocal,
            smooth
          );
          lerpEuler(activeState.boomboxCd, cdTargetEuler, smooth);
        }

        shouldPulseSpeakers = true;
        if (t - item.cdArrivedAt >= PLAYER_LOAD_DELAY) {
          playerReady = true;
        }
      }
    } else if (item.cd) {
      item.cdHandedOff = false;
      item.cdStartQuat = null;
      item.slideOriginLocal = null;
      item.cd.visible = true;
      if (item.cd.parent !== item.jewelCase) {
        item.jewelCase.attach(item.cd);
      }
      item.cd.scale.setScalar(1);
      item.cd.position.lerp(item.cdBasePos, ejectSmooth);
      lerpEuler(item.cd, scratch.zeroRot, ejectSmooth);
    }
  }

  return { shouldPulseSpeakers, panelReady, playerReady };
}