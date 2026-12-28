import * as THREE from 'three';
/** Atlaisvina vaizdo plokštės atmintį: geometrijas, medžiagas, kaulų tekstūras. Bendros dalys pažymėtos userData.shared. */
export function free(o: THREE.Object3D) {
  o.traverse((q) => { const m = q as THREE.SkinnedMesh; if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); for (const x of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) if (!x.userData.shared) x.dispose(); if (m.isSkinnedMesh) m.skeleton.dispose(); if ((q as THREE.InstancedMesh).isInstancedMesh) (q as THREE.InstancedMesh).dispose(); });
}
