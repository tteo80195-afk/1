import type { AnimalId } from './animals.ts';
/** Trečio asmens kamera: atstumas už nugaros ir regos lauko pataisa (laipsniais); aukštį lemia gyvūno akys (animals.ts, eye). */
export const CAM: Record<AnimalId, { d: number; fov: number }> = {
  lion: { d: 4.6, fov: 0 }, cobra: { d: 3.6, fov: -2 }, anaconda: { d: 5.2, fov: 2 }, bear: { d: 5.6, fov: -4 }, eagle: { d: 5.4, fov: 6 },
  porcupine: { d: 3.8, fov: -2 }, rhino: { d: 5.8, fov: 2 }, chameleon: { d: 3.4, fov: 0 }, frog: { d: 4.2, fov: 4 }, mole: { d: 3.4, fov: 0 },
};
