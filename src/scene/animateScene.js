import * as THREE from 'three';
import {
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  BOOMBOX_ACTIVE_POS,
  BOOMBOX_ACTIVE_SCALE,
  SELECTED_CASE_POS,
  FACE_OFFSET_ANGLE,
  CASE_OPEN_AXIS,
  CASE_OPEN_ANGLE,
  CASE_CLOSE_AFTER_EJECT_TIME,
  ANIMATION_COMPLETE_TIME,
  PLAYER_LOAD_DELAY,
  CD_STEP_RIGHT_X,
  CD_STEP_BACK_Z,
  CD_EJECT_SMOOTH,
  CD_BOOMBOX_DROP_OFFSET,
  CD_ARRIVE_THRESHOLD,
  BOOMBOX_CD_INSERT_OFFSET,
  BOOMBOX_CD_FLAT_ROTATION,
  CD_AXIS_OFFSET,
  SPEAKERS_PULSE_DELAY,
  SCROLL_MIN_X,
  SCROLL_MAX_X,
} from '../data/projects.js';

const AXES = ['x', 'y', 'z'];

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpEuler(obj, targetEuler, smooth) {
  if (!obj) return;
  for (const axis of AXES) {
    obj.rotation[axis] = THREE.MathUtils.lerp(
      obj.rotation[axis],
      targetEuler[axis],
      smooth
    );
  }
}

export function createSceneAnimator({
  renderer,
  scene,
  camera,
  items,
  state,
  selectedIdRef,
  scrollStateRef,
  onScrollStateChange,
  onSequenceStateChange,
}) {
  const clock = new THREE.Clock();
  let animationFrameId;

  const selectedLocalPos = new THREE.Vector3();
  const dropWorldPos = new THREE.Vector3();
  const dropLocalPos = new THREE.Vector3();
  const boomboxCdTargetLocal = new THREE.Vector3();
  const frontTargetRot = new THREE.Euler();
  const cdTargetRot = new THREE.Euler();
  const zeroRot = new THREE.Euler(0, 0, 0);

  let lastCanLeft = null;
  let lastCanRight = null;
  let lastPanelReady = null;
  let lastPlayerReady = null;
  const eps = 0.04;

  const updateScroll = (activeState, smooth) => {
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

  const updateBoombox = (activeState, hasAnySelected, smooth) => {
    if (activeState?.boombox) {
      const targetPos = hasAnySelected ? BOOMBOX_ACTIVE_POS : BOOMBOX_POS;
      const targetScale = hasAnySelected ? BOOMBOX_ACTIVE_SCALE : BOOMBOX_SCALE;

      activeState.boombox.position.lerp(targetPos, smooth);
      activeState.boombox.scale.setScalar(
        THREE.MathUtils.lerp(activeState.boombox.scale.x, targetScale, smooth)
      );
      activeState.boombox.updateWorldMatrix(true, true);
    }

    if (!hasAnySelected && activeState?.boomboxCd) {
      activeState.boomboxCd.visible = false;
      activeState.boomboxCd.position.set(0, 0, 0);
      activeState.boomboxCd.rotation.set(0, 0, 0);
    }
  };

  const updateSpeakers = (activeState, shouldPulseSpeakers, elapsed, smooth) => {
    if (!activeState?.speakers || !activeState?.speakersBaseScale) return;

    const pulseFactor = shouldPulseSpeakers
      ? 1 + Math.sin(elapsed * 10) * 0.045
      : 1;

    for (const axis of AXES) {
      const target = activeState.speakersBaseScale[axis] * pulseFactor;
      activeState.speakers.scale[axis] = THREE.MathUtils.lerp(
        activeState.speakers.scale[axis],
        target,
        smooth
      );
    }
  };

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();
    const smooth = 1 - Math.exp(-9 * delta);
    const ejectSmooth = 1 - Math.exp(-CD_EJECT_SMOOTH * delta);
    const activeId = selectedIdRef.current;
    const hasAnySelected = activeId !== null;

    const activeState = scrollStateRef?.current ?? state;
    let shouldPulseSpeakers = false;
    let nextPanelReady = false;
    let nextPlayerReady = false;

    cdTargetRot.set(
      BOOMBOX_CD_FLAT_ROTATION.x + CD_AXIS_OFFSET.x,
      BOOMBOX_CD_FLAT_ROTATION.y + CD_AXIS_OFFSET.y,
      BOOMBOX_CD_FLAT_ROTATION.z + CD_AXIS_OFFSET.z
    );

    updateScroll(activeState, smooth);
    updateBoombox(activeState, hasAnySelected, smooth);

    items.forEach((item) => {
      const isSelected = activeId === item.project.id;
      const hasOtherSelected = hasAnySelected && !isSelected;

      if (isSelected) {
        item.selectElapsed += delta;
      } else {
        item.selectElapsed = 0;
        item.cdArrivedAt = null;
        item.cdHandedOff = false;
      }

      let targetPos = item.basePos;
      let targetScale = item.baseCaseScale;

      if (isSelected) {
        selectedLocalPos.copy(SELECTED_CASE_POS);
        if (activeState?.casesGroup) {
          activeState.casesGroup.worldToLocal(selectedLocalPos);
        }
        targetPos = selectedLocalPos;
        targetScale = item.baseCaseScale * 1.25;
      } else if (hasOtherSelected) {
        targetPos = item.bgPos;
        targetScale = item.baseCaseScale * 0.78;
      } else if (item.hovered) {
        targetPos = item.hoverPos;
        targetScale = item.baseCaseScale * 1.15;
      }

      item.jewelCase.position.lerp(targetPos, smooth);
      item.jewelCase.scale.setScalar(
        THREE.MathUtils.lerp(item.jewelCase.scale.x, targetScale, smooth)
      );
      item.jewelCase.rotation.x = THREE.MathUtils.lerp(
        item.jewelCase.rotation.x,
        0,
        smooth
      );
      item.jewelCase.rotation.z = THREE.MathUtils.lerp(
        item.jewelCase.rotation.z,
        0,
        smooth
      );

      if (item.hovered || isSelected) {
        item.jewelCase.updateWorldMatrix(true, false);
        const worldCasePos = new THREE.Vector3().setFromMatrixPosition(
          item.jewelCase.matrixWorld
        );
        const targetYaw =
          Math.atan2(
            camera.position.x - worldCasePos.x,
            camera.position.z - worldCasePos.z
          ) + FACE_OFFSET_ANGLE;
        const deltaYaw = normalizeAngle(targetYaw - item.jewelCase.rotation.y);
        item.jewelCase.rotation.y += deltaYaw * smooth;
      } else {
        item.jewelCase.rotation.y += 0.7 * delta;
      }

      item.jewelCase.updateWorldMatrix(true, true);

      const t = item.selectElapsed;

      if (item.caseFront) {
        const shouldOpenFront =
          isSelected && t >= 0.2 && t < CASE_CLOSE_AFTER_EJECT_TIME;
        frontTargetRot.set(
          item.caseFrontBaseRot.x +
            (CASE_OPEN_AXIS === 'x' && shouldOpenFront ? CASE_OPEN_ANGLE : 0),
          item.caseFrontBaseRot.y +
            (CASE_OPEN_AXIS === 'y' && shouldOpenFront ? CASE_OPEN_ANGLE : 0),
          item.caseFrontBaseRot.z +
            (CASE_OPEN_AXIS === 'z' && shouldOpenFront ? CASE_OPEN_ANGLE : 0)
        );
        lerpEuler(item.caseFront, frontTargetRot, smooth);
      }

      if (isSelected) {
        const stepOut = t >= 0.45;
        const stepToDropPoint = t >= 0.85;

        if (t >= ANIMATION_COMPLETE_TIME) {
          nextPanelReady = true;
        }

        if (!item.cdHandedOff) {
          if (item.cd) item.cd.visible = true;

          if (stepToDropPoint && activeState?.boombox && item.cd) {
            // Point de relais exact en coordonnées monde puis converti dans le repère de jewelCase
            dropWorldPos
              .copy(CD_BOOMBOX_DROP_OFFSET)
              .applyMatrix4(activeState.boombox.matrixWorld);
            dropLocalPos.copy(dropWorldPos);
            item.jewelCase.worldToLocal(dropLocalPos);

            item.cd.position.lerp(dropLocalPos, smooth);
            lerpEuler(item.cd, cdTargetRot, smooth);

            if (
              item.cd.position.distanceTo(dropLocalPos) < CD_ARRIVE_THRESHOLD ||
              t >= 1.45
            ) {
              item.cdHandedOff = true;
              item.cd.visible = false;
              item.cdArrivedAt = t;

              if (activeState.boomboxCd) {
                activeState.boomboxCd.visible = true;
                activeState.boomboxCd.position.copy(CD_BOOMBOX_DROP_OFFSET);
                activeState.boomboxCd.rotation.copy(cdTargetRot);
              }
            }
          } else if (stepToDropPoint && t >= 1.45) {
            item.cdHandedOff = true;
            item.cdArrivedAt = t;
          } else if (item.cd) {
            dropLocalPos.set(
              item.cdBasePos.x + (stepOut ? CD_STEP_RIGHT_X : 0),
              item.cdBasePos.y,
              item.cdBasePos.z + (stepOut ? CD_STEP_BACK_Z : 0)
            );
            item.cd.position.lerp(dropLocalPos, smooth);
            if (stepOut) {
              lerpEuler(item.cd, cdTargetRot, smooth);
            } else {
              lerpEuler(item.cd, zeroRot, smooth);
            }
          }
        } else {
          if (item.cdArrivedAt === null) {
            item.cdArrivedAt = t;
          }

          if (activeState?.boomboxCd) {
            boomboxCdTargetLocal.copy(BOOMBOX_CD_INSERT_OFFSET);
            activeState.boomboxCd.position.lerp(boomboxCdTargetLocal, smooth);
            lerpEuler(activeState.boomboxCd, cdTargetRot, smooth);
          }

          if (t - item.cdArrivedAt >= SPEAKERS_PULSE_DELAY) {
            shouldPulseSpeakers = true;
          }
          if (t - item.cdArrivedAt >= PLAYER_LOAD_DELAY) {
            nextPlayerReady = true;
          }
        }
      } else if (item.cd) {
        item.cdHandedOff = false;
        item.cd.visible = true;
        item.cd.position.lerp(item.cdBasePos, ejectSmooth);
        lerpEuler(item.cd, zeroRot, ejectSmooth);
      }
    });

    if (
      typeof onSequenceStateChange === 'function' &&
      (nextPanelReady !== lastPanelReady || nextPlayerReady !== lastPlayerReady)
    ) {
      lastPanelReady = nextPanelReady;
      lastPlayerReady = nextPlayerReady;
      onSequenceStateChange({
        isPanelReady: nextPanelReady,
        isPlayerReady: nextPlayerReady,
      });
    }

    updateSpeakers(activeState, shouldPulseSpeakers, elapsed, smooth);
    renderer.render(scene, camera);
  };

  animate();

  return () => {
    cancelAnimationFrame(animationFrameId);
  };
}