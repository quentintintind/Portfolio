import * as THREE from 'three';
import { PROJECTS, CASE_ROTATION_OFFSET } from '../../data/projects.js';

const randomRange = (min, max) => min + Math.random() * (max - min);

export function buildProjectCases({
  projects = PROJECTS,
  caseGltf,
  cdGltf,
  textureLoader,
  camera,
  casesGroup,
}) {
  const items = [];
  const clickableMeshes = [];

  for (const project of projects) {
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

    // Déphasage uniquement sur Y (pas d'inclinaison X/Z qui retourne le boîtier)
    const initialRotY = randomRange(0, Math.PI * 2);

    jewelCase.position.copy(CASE_ROTATION_OFFSET);
    jewelCase.rotation.set(0, initialRotY, 0);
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
      bobPhase: randomRange(0, Math.PI * 2),
      bobSpeed: randomRange(1.4, 2.2),
      bobAmplitude: randomRange(0.03, 0.06),
    };

    jewelCase.traverse((child) => {
      if (child.isMesh) {
        child.userData.itemData = itemData;
        clickableMeshes.push(child);
      }
    });

    items.push(itemData);
  }

  return { items, clickableMeshes };
}