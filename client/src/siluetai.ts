import * as THREE from 'three';
import { ANIMALS, ANIMAL_IDS } from '../../shared/animals.ts';
import { makeAnimal } from './render/animals.ts';
import { Animator, restPose } from './render/animate.ts';

/** ?testas=1&siluetai=1 – visi gyvūnai juodi ant balto, 64 px ir padidinti: ar atpažįstami be spalvos. */
export function silhouettes() {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(256, 256, false); const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50), black = new THREE.MeshBasicMaterial({ color: 0 });
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;overflow:auto;padding:28px;display:grid;grid-template-columns:repeat(5,1fr);gap:22px;font:600 15px sans-serif;z-index:99'; box.id = 'siluetai';
  for (const id of ANIMAL_IDS) {
    const cell = document.createElement('div');
    for (const run of [false, true]) {
      const sc = new THREE.Scene(); sc.background = new THREE.Color(0xffffff); const m = makeAnimal(id, 0), an = new Animator(m), p = restPose(); p.yaw = 0.3; if (run) { if (id === 'eagle') { p.ground = false; p.glide = true; p.y = 0.6; } p.fwd = ANIMALS[id].speed; }
      for (let i = 0; i < 97; i++) { if (m.model.kind === 'snake') p.yaw = 0.75 + Math.sin(i / 9) * 0.6; p.x += (Math.cos(p.yaw) * (p.fwd || 0.01)) / 60; p.z += (Math.sin(p.yaw) * (p.fwd || 0.01)) / 60; an.update(p, 1 / 60); } sc.add(m.root); sc.overrideMaterial = black;
      sc.updateMatrixWorld(true); const bb = new THREE.Box3(), v = new THREE.Vector3(); m.bones.forEach((b) => bb.expandByPoint(b.getWorldPosition(v))); const mid = bb.getCenter(new THREE.Vector3()), size = bb.getSize(v).length() + m.model.height * 0.55; cam.position.set(mid.x, mid.y + size * (m.model.kind === 'snake' ? 0.75 : 0.35), mid.z + size * 2.2); cam.lookAt(mid); r.render(sc, cam);
      const url = r.domElement.toDataURL(); for (const px of [64, 128]) { const i = new Image(px, px); i.src = url; i.alt = ''; cell.append(i); } cell.append(document.createElement('br'));
    }
    cell.append(id); box.append(cell);
  }
  document.body.append(box); r.dispose();
}
