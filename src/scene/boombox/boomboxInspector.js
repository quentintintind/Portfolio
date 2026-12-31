export function logBoomboxHierarchy(boombox) {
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

  boombox.traverse((node) => {
    summary.totalNodes += 1;
    if (node.name) {
      summary.byName[node.name] = node;
    }

    if (node.isMesh) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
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

      const scale = node.matrixWorld.elements;
      summary.meshes.push({
        name: node.name || '(mesh sans nom)',
        parent: node.parent?.name || '(root)',
        materials: matNames,
        localPos: node.position.toArray().map((n) => Number(n.toFixed(3))),
        worldScale: [
          Number(Math.hypot(scale[0], scale[1], scale[2]).toFixed(3)),
          Number(Math.hypot(scale[4], scale[5], scale[6]).toFixed(3)),
          Number(Math.hypot(scale[8], scale[9], scale[10]).toFixed(3)),
        ],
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