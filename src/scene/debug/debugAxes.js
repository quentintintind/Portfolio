import * as THREE from 'three';

// Passe à false pour couper tous les axes d'un coup
export const ENABLE_DEBUG_AXES = true;

/**
 * Crée un repère X/Y/Z visible au-dessus des géométries pour régler les offsets.
 */
function createLocalAxesHelper(size = 0.35, name = 'axes') {
  const helper = new THREE.AxesHelper(size);
  helper.name = name;

  helper.traverse((child) => {
    if (child.material) {
      child.material.depthTest = false;
      child.material.transparent = true;
      child.material.opacity = 0.92;
    }
    child.renderOrder = 999;
  });

  return helper;
}

/**
 * Attache les axes locaux sur la scène et sur CHAQUE objet (Object3D) qu'elle contient.
 * Note : attacher un helper sur un parent puis sur ses enfants est volontaire pour voir
 * la différence entre le repère local d'un conteneur (ex: pivot / groupe) et celui de ses sous-objets.
 */
export function attachAllSceneAxes(scene, { size = 0.35, logObjects = true } = {}) {
  if (!ENABLE_DEBUG_AXES || !scene) return () => {};

  scene.updateMatrixWorld(true);

  const targets = [scene];
  scene.traverse((node) => {
    // Évite de re-marquer les helpers eux-mêmes ou des objets non-Object3D
    if (!node || !node.isObject3D) return;
    if (node.isAxesHelper || node.name?.startsWith('debug-axes-')) return;
    targets.push(node);
  });

  const attached = [];

  targets.forEach((obj, index) => {
    const label = obj === scene ? 'scene-root' : (obj.name || `object-${index}`);
    const helper = createLocalAxesHelper(size, `debug-axes-${label}`);
    obj.add(helper);
    attached.push({ target: obj, helper, label });
  });

  if (logObjects) {
    console.group('[Debug Axes] Repères locaux attachés');
    console.table(
      attached.map(({ target, label }) => ({
        objet: label,
        type: target.type,
        parent: target.parent?.name || (target.parent ? target.parent.type : 'aucun'),
        posLocale: target.position.toArray().map((v) => Number(v.toFixed(3))),
        rotLocale: [
          Number(target.rotation.x.toFixed(3)),
          Number(target.rotation.y.toFixed(3)),
          Number(target.rotation.z.toFixed(3)),
        ],
      }))
    );
    console.groupEnd();
  }

  return () => {
    attached.forEach(({ target, helper }) => {
      target.remove(helper);
      helper.dispose?.();
    });
  };
}