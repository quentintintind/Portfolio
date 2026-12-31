import * as THREE from 'three';
import { AXES } from '../core/math.js';

function getSpeakerSide(boombox, unitName, coneName, capName) {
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
}

export function extractSpeakerRigV2(boombox, animations = []) {
  return {
    L: getSpeakerSide(boombox, 'speaker_unit_L', 'spk_cone_L', 'spk_dustcap_L'),
    R: getSpeakerSide(
      boombox,
      'speaker_unit_R',
      'spk_cone_L001',
      'spk_dustcap_L001'
    ),
    clipNames: animations.map((a) => a.name),
  };
}

export function setSpeakerExcursion(rig, excursion = 0, axis = 'z') {
  if (!rig) return;

  for (const side of ['L', 'R']) {
    const s = rig[side];
    if (!s?.cone) continue;

    if (s.cone.morphTargetInfluences && s.morphNames.length > 0) {
      s.cone.morphTargetInfluences[0] = excursion;
      if (s.dustcap?.morphTargetInfluences?.length > 0) {
        s.dustcap.morphTargetInfluences[0] = excursion;
      }
      continue;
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
  }
}

export function resetSpeakerExcursion(rig) {
  if (!rig) return;

  for (const side of ['L', 'R']) {
    const s = rig[side];
    if (!s) continue;

    if (s.cone && s.baseConePos) s.cone.position.copy(s.baseConePos);
    if (s.cone?.morphTargetInfluences && s.baseMorph.length > 0) {
      s.baseMorph.forEach((val, idx) => {
        s.cone.morphTargetInfluences[idx] = val;
      });
    }
    if (s.dustcap && s.baseCapPos) s.dustcap.position.copy(s.baseCapPos);
  }
}

export function getExcursionTargets(activeState) {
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
          : Object.keys(dict).find((k) => k.toLowerCase().includes('excursion'));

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

export function updateSpeakers(activeState, smooth) {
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
}