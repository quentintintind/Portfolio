import * as THREE from 'three';
import {
  BOOMBOX_SMOOTH_SPEED,
  BOOMBOX_CD_FLAT_ROTATION,
  CD_AXIS_OFFSET,
  CD_EJECT_SMOOTH,
} from '../../data/projects.js';
import { createAnimatorScratch } from '../core/scratch.js';
import {
  updateBoombox,
  updateBoomboxAndCdHitbox,
} from '../boombox/boomboxAnimator.js';
import { updateSpeakers } from '../boombox/speakerRig.js';
import {
  createScrollUpdater,
  updateCasesAndCds,
} from '../cases/caseAnimator.js';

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
  const scratch = createAnimatorScratch();
  const updateScroll = createScrollUpdater(onScrollStateChange);
  const debugState = { lastDebugLogTime: 0 };

  let animationFrameId;
  let lastPanelReady = null;
  let lastPlayerReady = null;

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

    scratch.cdTargetEuler.set(
      BOOMBOX_CD_FLAT_ROTATION.x + CD_AXIS_OFFSET.x,
      BOOMBOX_CD_FLAT_ROTATION.y + CD_AXIS_OFFSET.y,
      BOOMBOX_CD_FLAT_ROTATION.z + CD_AXIS_OFFSET.z
    );
    scratch.targetQuat.setFromEuler(scratch.cdTargetEuler);

    updateScroll(activeState, smooth);
    updateBoombox(
      activeState,
      hasAnySelected,
      boomboxSmooth,
      scratch.cdTargetEuler
    );

    const { panelReady, playerReady } = updateCasesAndCds({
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
      cdTargetEuler: scratch.cdTargetEuler,
      targetQuat: scratch.targetQuat,
    });

    const anyHandedOff = items.some((it) => it.cdHandedOff);
    updateBoomboxAndCdHitbox({
      activeState,
      hasAnySelected,
      anyHandedOff,
      elapsed,
      activeId,
      scratch,
      debugState,
    });

    if (
      typeof onSequenceStateChange === 'function' &&
      (panelReady !== lastPanelReady || playerReady !== lastPlayerReady)
    ) {
      lastPanelReady = panelReady;
      lastPlayerReady = playerReady;
      onSequenceStateChange({
        isPanelReady: panelReady,
        isPlayerReady: playerReady,
      });
    }

    updateSpeakers(activeState, smooth);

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