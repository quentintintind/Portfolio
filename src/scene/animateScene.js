import * as THREE from 'three';
import { OBB } from 'three/examples/jsm/math/OBB.js';
import {
  BOOMBOX_POS,
  BOOMBOX_SCALE,
  BOOMBOX_ACTIVE_POS,
  BOOMBOX_ACTIVE_SCALE,
  BOOMBOX_SMOOTH_SPEED,
  BOOMBOX_CD_SCALE,
  BOOMBOX_HITBOX_SIZE,
  BOOMBOX_HITBOX_OFFSET,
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
  BOOMBOX_CD_INSERT_OFFSET,
  BOOMBOX_CD_FLAT_ROTATION,
  CD_AXIS_OFFSET,
  CD_EJECT_SMOOTH,
  SCROLL_MIN_X,
  SCROLL_MAX_X,
  ANIMATION_COMPLETE_TIME,
  PLAYER_LOAD_DELAY,
  ENABLE_DEBUG_HITBOXES,
} from '../data/projects.js';

const AXES = ['x', 'y', 'z'];
const HIDE_BOOMBOX_CD_ON_CHASSIS_HIT = true;

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, smooth) {
  return current + normalizeAngle(target - current) * smooth;
}

function lerpEuler(obj, targetEuler, smooth) {
  if (!obj) return;
  for (const axis of AXES) {
    obj.rotation[axis] = lerpAngle(obj.rotation[axis], targetEuler[axis], smooth);
  }
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function createSceneAnimator({
  renderer,
  scene,
  camera,
  background,
  items,
  state,
  selectedIdRef,
  scrollStateRef,
  onScrollStateChange,
  onSequenceStateChange,
}) {
  const clock = new THREE.Clock();
  let animationFrameId;

  const worldCasePos = new THREE.Vector3();
  const slideTargetLocal = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const p3 = new THREE.Vector3();
  const bezierPoint = new THREE.Vector3();
  const boomboxCdTargetLocal = new THREE.Vector3();
  const obbHalfSize = new THREE.Vector3();
  const obbWorldCenter = new THREE.Vector3();

  const tempBox = new THREE.Box3();
  const chassisObb = new OBB();

  const frontTargetRot = new THREE.Euler();
  const cdTargetEuler = new THREE.Euler();
  const startQuat = new THREE.Quaternion();
  const targetQuat = new THREE.Quaternion();
  const zeroRot = new THREE.Euler(0, 0, 0);

  let lastCanLeft = null;
  let lastCanRight = null;
  let lastPanelReady = null;
  let lastPlayerReady = null;
  let lastDebugLogTime = 0;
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

  const updateBoombox = (activeState, hasAnySelected, boomboxSmooth) => {
    if (activeState?.boombox) {
      const targetPos = hasAnySelected ? BOOMBOX_ACTIVE_POS : BOOMBOX_POS;
      const targetScale = hasAnySelected ? BOOMBOX_ACTIVE_SCALE : BOOMBOX_SCALE;
      const baseRotY = activeState.boomboxBaseRotY ?? 0;
      const dragYaw = activeState.boomboxDragYaw ?? 0;

      activeState.boombox.position.lerp(targetPos, boomboxSmooth);
      activeState.boombox.scale.setScalar(
        THREE.MathUtils.lerp(
          activeState.boombox.scale.x,
          targetScale,
          boomboxSmooth
        )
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
  };

  const updateBoomboxAndCdHitbox = (
    activeState,
    hasAnySelected,
    anyHandedOff,
    elapsed,
    activeId
  ) => {
    const showDebug = Boolean(activeState?.debugHitboxes ?? ENABLE_DEBUG_HITBOXES);
    const boombox = activeState?.boombox;
    const boomboxCd = activeState?.boomboxCd;

    if (activeState?.boomboxHitboxHelper) {
      activeState.boomboxHitboxHelper.visible = showDebug && Boolean(boombox);
    }

    if (!boombox || !boomboxCd) {
      return { insideChassis: false, reason: 'missing_boombox_or_cd' };
    }

    // 1. OBB de la boombox (suit la rotation/scale du modèle)
    boombox.updateWorldMatrix(true, false);
    obbHalfSize.set(
      BOOMBOX_HITBOX_SIZE.x * boombox.scale.x * 0.5,
      BOOMBOX_HITBOX_SIZE.y * boombox.scale.y * 0.5,
      BOOMBOX_HITBOX_SIZE.z * boombox.scale.z * 0.5
    );
    obbWorldCenter
      .copy(BOOMBOX_HITBOX_OFFSET)
      .applyMatrix4(boombox.matrixWorld);

    chassisObb.center.copy(obbWorldCenter);
    chassisObb.halfSize.copy(obbHalfSize);
    chassisObb.rotation.setFromMatrix4(boombox.matrixWorld);

    // 2. AABB simple sur boomboxCd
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
        insideChassis = chassisObb.intersectsBox3(activeState.boomboxCdBox);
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

    if (logsEnabled && elapsed - lastDebugLogTime >= 0.5) {
      lastDebugLogTime = elapsed;
      const cdCenter = new THREE.Vector3();
      const cdSize = new THREE.Vector3();
      activeState.boomboxCdBox.getCenter(cdCenter);
      activeState.boomboxCdBox.getSize(cdSize);
      
      console.log('[CD Debug]', {
        activeId,
        boomboxCdVisible: boomboxCd.visible,
        insideChassis,
        reason,
        obbCenter: chassisObb.center.toArray().map((n) => Number(n.toFixed(3))),
        obbHalfSize: chassisObb.halfSize.toArray().map((n) => Number(n.toFixed(3))),
        cdCenter: cdCenter.toArray().map((n) => Number(n.toFixed(3))),
        cdSize: cdSize.toArray().map((n) => Number(n.toFixed(3))),
      });
    }

    return { insideChassis, reason };
  };

  function getExcursionTargets(activeState) {
    if (activeState._excursionTargets) {
      return activeState._excursionTargets;
    }

    const root = activeState?.boombox || activeState?.scene;
    const targets = [];

    if (root) {
      root.traverse((node) => {
        if (
          !node.isMesh ||
          !node.morphTargetDictionary ||
          !node.morphTargetInfluences
        ) {
          return;
        }
        const dict = node.morphTargetDictionary;
        const key =
          'excursion' in dict
            ? 'excursion'
            : Object.keys(dict).find((k) =>
                k.toLowerCase().includes('excursion')
              );

        if (key !== undefined) {
          targets.push({ mesh: node, index: dict[key] });
        }
      });
    }

    if (activeState?.boombox) {
      activeState._excursionTargets = targets;
    }
    return targets;
  }

  const updateSpeakers = (activeState, _shouldPulseSpeakers, _elapsed, smooth) => {
    const rawAnalysis = activeState?.audioAnalysis;
    const analysis =
      rawAnalysis && 'current' in rawAnalysis ? rawAnalysis.current : rawAnalysis;
    const isAudioLive = Boolean(analysis?.isActive);
    const peakFreq = analysis?.peakFreq;
    const kickBoost = analysis?.transients?.kick || 0;

    let excursionTarget = 0;
    if (isAudioLive && peakFreq) {
      const positiveWave = (Math.sin(peakFreq.phase || 0) + 1) * 0.5;
      const amp = Math.max(0, Math.min(1, peakFreq.amp || 0));
      const maxExcursion = 0.85;
      excursionTarget = THREE.MathUtils.clamp(
        positiveWave * maxExcursion * amp + kickBoost * 0.25,
        0,
        1
      );
    }

    const fastSmooth = Math.min(1, smooth * 1.6);
    const targets = getExcursionTargets(activeState);

    if (targets.length > 0) {
      for (const { mesh, index } of targets) {
        const current = mesh.morphTargetInfluences[index] ?? 0;
        mesh.morphTargetInfluences[index] = THREE.MathUtils.lerp(
          current,
          excursionTarget,
          fastSmooth
        );
      }
      return;
    }

    const speakers = activeState?.speakers;
    const baseScale = activeState?.speakersBaseScale;
    if (!speakers || !baseScale) return;

    const scaleFactor = 1 + excursionTarget * 0.04;
    for (const axis of AXES) {
      const target = baseScale[axis] * scaleFactor;
      speakers.scale[axis] = THREE.MathUtils.lerp(
        speakers.scale[axis],
        target,
        fastSmooth
      );
    }
  };

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();
    const smooth = 1 - Math.exp(-9 * delta);
    const boomboxSmooth = 1 - Math.exp(-BOOMBOX_SMOOTH_SPEED * delta);
    const ejectSmooth = 1 - Math.exp(-CD_EJECT_SMOOTH * delta);
    const activeId = selectedIdRef.current;
    const hasAnySelected = activeId !== null;

    const activeState = scrollStateRef?.current ?? state;
    const targetScene = activeState?.scene ?? scene;
    const targetCasesGroup = activeState?.casesGroup;

    let shouldPulseSpeakers = false;
    let nextPanelReady = false;
    let nextPlayerReady = false;

    cdTargetEuler.set(
      BOOMBOX_CD_FLAT_ROTATION.x + CD_AXIS_OFFSET.x,
      BOOMBOX_CD_FLAT_ROTATION.y + CD_AXIS_OFFSET.y,
      BOOMBOX_CD_FLAT_ROTATION.z + CD_AXIS_OFFSET.z
    );
    targetQuat.setFromEuler(cdTargetEuler);

    updateScroll(activeState, smooth);
    updateBoombox(activeState, hasAnySelected, boomboxSmooth);

    items.forEach((item) => {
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

      item.jewelCase.position.lerp(targetPos, smooth);
      item.jewelCase.scale.setScalar(
        THREE.MathUtils.lerp(item.jewelCase.scale.x, targetScale, smooth)
      );
      item.jewelCase.rotation.x = lerpAngle(item.jewelCase.rotation.x, 0, smooth);
      item.jewelCase.rotation.z = lerpAngle(item.jewelCase.rotation.z, 0, smooth);

      if (item.hovered || isSelected) {
        item.jewelCase.updateWorldMatrix(true, false);
        worldCasePos.setFromMatrixPosition(item.jewelCase.matrixWorld);
        const targetYaw =
          Math.atan2(
            camera.position.x - worldCasePos.x,
            camera.position.z - worldCasePos.z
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
        if (t >= ANIMATION_COMPLETE_TIME) {
          nextPanelReady = true;
        }

        if (!item.cdHandedOff) {
          if (item.cd) {
            item.cd.visible = true;
          }

          if (t < CD_CURVE_START_TIME) {
            if (item.cd && item.cd.parent !== item.jewelCase) {
              item.jewelCase.attach(item.cd);
            }
            if (item.cd) {
              item.cd.scale.setScalar(1);
              if (t < CD_SLIDE_START_TIME) {
                item.cd.position.lerp(item.cdBasePos, smooth);
                lerpEuler(item.cd, zeroRot, smooth);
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
                slideTargetLocal.set(
                  item.cdBasePos.x + CD_SLIDE_OUT_OFFSET.x,
                  item.cdBasePos.y + CD_SLIDE_OUT_OFFSET.y,
                  item.cdBasePos.z + CD_SLIDE_OUT_OFFSET.z
                );
                item.cd.position.lerpVectors(
                  item.slideOriginLocal,
                  slideTargetLocal,
                  slideU
                );
                lerpEuler(item.cd, zeroRot, smooth);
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

            p1.set(
              item.cdBasePos.x + CD_SLIDE_OUT_OFFSET.x,
              item.cdBasePos.y + CD_SLIDE_OUT_OFFSET.y,
              item.cdBasePos.z + CD_SLIDE_OUT_OFFSET.z
            ).applyMatrix4(item.jewelCase.matrixWorld);

            p3.copy(CD_BOOMBOX_DROP_OFFSET).applyMatrix4(
              activeState.boombox.matrixWorld
            );

            p2.lerpVectors(p1, p3, CD_CURVE_MID_FACTOR);
            p2.y += CD_CURVE_LIFT_Y;

            const oneMinusU = 1 - u;
            bezierPoint
              .set(0, 0, 0)
              .addScaledVector(p1, oneMinusU * oneMinusU)
              .addScaledVector(p2, 2 * oneMinusU * u)
              .addScaledVector(p3, u * u);

            item.cd.position.copy(bezierPoint);

            startQuat.copy(item.cdStartQuat || item.cd.quaternion);
            item.cd.quaternion.slerpQuaternions(startQuat, targetQuat, u);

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
            boomboxCdTargetLocal.copy(BOOMBOX_CD_INSERT_OFFSET);
            activeState.boomboxCd.position.lerp(boomboxCdTargetLocal, smooth);
            lerpEuler(activeState.boomboxCd, cdTargetEuler, smooth);
          }

          shouldPulseSpeakers = true;
          if (t - item.cdArrivedAt >= PLAYER_LOAD_DELAY) {
            nextPlayerReady = true;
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
        lerpEuler(item.cd, zeroRot, ejectSmooth);
      }
    });

    const anyHandedOff = items.some((it) => it.cdHandedOff);
    updateBoomboxAndCdHitbox(
      activeState,
      hasAnySelected,
      anyHandedOff,
      elapsed,
      activeId
    );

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

    const bg = background ?? activeState?.background;
    renderer.clear();
    if (bg) {
      renderer.render(bg.bgScene, bg.bgCamera);
    }
    renderer.clearDepth();
    renderer.render(targetScene, camera);
  };

  animate();

  return () => {
    cancelAnimationFrame(animationFrameId);
  };
}