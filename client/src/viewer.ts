import * as THREE from 'three';
import { ANIMAL_IDS, type AnimalId } from '../../shared/animals.ts';
import { makeAnimal } from './render/animals.ts';
import { Animator, restPose } from './render/animate.ts';
// Vidinis įrankis modeliams tikrinti: ?a=lion,bear&skin=0&pose=run
const q = new URLSearchParams(location.search), ids = (q.get('a')?.split(',') ?? ANIMAL_IDS) as AnimalId[], pose = q.get('pose') ?? 'idle', ang = Number(q.get('ang') ?? 0.7), cols = Number(q.get('cols') ?? 5);
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(0xb9cfd2); sc.add(new THREE.HemisphereLight(0xdfeeff, 0x8a7a5a, 1.6)); const d = new THREE.DirectionalLight(0xffe2b0, 3); d.position.set(6, 12, 8); d.castShadow = true; Object.assign(d.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); d.shadow.mapSize.set(2048, 2048); sc.add(d);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0xc9b98f })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
const skins = q.get('skins') ? [0, 1, 2, 3] : [Number(q.get('skin') ?? 0)]; let n = 0; const list: [Animator, ReturnType<typeof restPose>][] = [];
for (const id of ids) for (const s of skins) { const m = makeAnimal(id, s), p = restPose(); p.x = (n % cols) * 3.6; p.z = Math.floor(n / cols) * 3.6; p.yaw = ang; if (pose === 'run') p.fwd = 6; if (pose === 'air') { p.ground = false; p.vy = 2; p.y = 0.8; p.fwd = 6; } if (pose === 'rear') p.rear = true; sc.add(m.root); list.push([new Animator(m), p]); n++; }
const rows = Math.ceil(n / cols), cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 100), cx = ((Math.min(cols, n) - 1) * 3.6) / 2, cz = ((rows - 1) * 3.6) / 2, D = Number(q.get('d') ?? 6 + Math.min(cols, n) * 2.2); cam.position.set(cx, D * 0.42, cz + D); cam.lookAt(cx, 0.5, cz);
for (let i = 0; i < 40; i++) for (const [a, p] of list) { if (pose === 'atk') p.atk = Math.min(0.14, i * 0.02); a.update(p, 0.033); }
r.render(sc, cam); (window as unknown as Record<string, unknown>).ready = true; document.title = 'ready ' + list.map(([a]) => a.a.mesh.geometry.index!.count / 3).join(',');
