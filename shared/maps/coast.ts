import { Builder, p3, type MapDef } from './builder.ts';

/** „Gintaro įlanka“: žvejų kaimelis kopose. Vakaruose – nešėjai, rytuose – sergėtojai. */
export function coast(): MapDef {
  const b = new Builder(88, 60, 6);
  // --- erdvės
  b.carve(2, 22, 14, 38);            // nešėjų pradžia
  b.carve(4, 5, 14, 22);             // šiaurinis takas žemyn
  b.carve(4, 4, 50, 13);             // A ilgasis
  b.carve(50, 3, 72, 22);            // A lizdo aikštė
  b.carve(72, 8, 84, 22);            // A -> sergėtojai
  b.carve(74, 22, 86, 38);           // sergėtojų pradžia
  b.carve(14, 26, 30, 34);           // vidurys, vakarai
  b.carve(30, 22, 54, 38);           // vidurio aikštė
  b.carve(54, 26, 74, 34);           // vidurys, rytai
  b.carve(38, 13, 44, 22);           // jungtis vidurys -> A
  b.carve(55, 22, 59, 26);           // langas vidurys -> A lizdas
  b.carve(4, 38, 14, 55);            // pietinis takas
  b.carve(4, 46, 48, 56);            // B ilgasis (pakrantė)
  b.carve(48, 38, 72, 57);           // B lizdo aikštė
  b.carve(72, 38, 84, 50);           // B -> sergėtojai
  b.carve(33, 38, 39, 46);           // jungtis vidurys -> B ilgasis
  b.carve(58, 34, 62, 38);           // vidurys -> B lizdas
  // laužomi trumpikeliai
  b.carve(18, 13, 23, 26); b.breakable(18, 18, 23, 19);
  b.carve(18, 34, 23, 46); b.breakable(18, 40, 23, 41);
  b.carve(66, 22, 70, 26); b.breakable(66, 23.5, 70, 24.5);
  b.carve(67, 34, 71, 38); b.breakable(67, 35.5, 71, 36.5);
  // siauros angos gyvatėms ir kitiems mažiems
  b.tunnel(28, 13, 30, 26);
  b.tunnel(26, 34, 28, 46);
  b.tunnel(46, 13, 48, 22);
  b.tunnel(44, 38, 46, 46);
  b.tunnel(72, 24, 74, 26); b.carve(72, 22, 74, 24);
  b.walls();
  // --- A lizdas: aukštuma su rampomis, valtis
  b.box(63, 4, 72, 10, 1.6, 'deck'); b.ramp(63, 10, 67, 14, 1.6, 3, 'deck');
  b.box(55, 7, 58, 9, 1.3, 'crate'); b.box(55, 14, 57, 17, 2.4, 'crate'); b.box(68, 16, 71, 18, 1.3, 'crate');
  b.box(61.5, 18.5, 64, 20.5, 1.3, 'crate'); b.box(52, 10.5, 53.5, 12, 2.4, 'crate');
  // --- B lizdas: tiltas
  b.box(50, 40, 56, 44, 2, 'deck'); b.ramp(56, 40.5, 61, 43.5, 2, 1, 'deck');
  b.box(63, 49, 66, 51, 1.3, 'crate'); b.box(68, 42, 70, 45, 2.4, 'crate'); b.box(55, 53, 58, 55, 1.3, 'crate');
  b.box(52, 48, 53.5, 50.5, 1.3, 'crate'); b.box(69, 53, 71.5, 55, 1.3, 'crate');
  // --- vidurys: išvilkta valtis ir statinės
  b.box(39, 28, 46, 32, 1.5, 'boat'); b.box(33, 24, 35, 26, 2.4, 'crate'); b.box(49, 34, 51, 36, 2.4, 'crate');
  b.box(50, 24, 52, 25.5, 1.3, 'crate'); b.box(32, 35, 34, 36.5, 1.3, 'crate');
  b.box(63, 26, 64.5, 28.5, 1.3, 'crate'); b.box(22, 31, 24, 34, 1.3, 'crate');
  // --- ilgieji
  b.box(20, 4, 22, 6.5, 2.4, 'crate'); b.box(32, 10, 34.5, 13, 1.3, 'crate'); b.box(42, 4, 44, 7, 1.3, 'crate'); b.box(10, 10, 12, 12, 1.3, 'crate');
  b.box(16, 53, 18.5, 56, 1.3, 'crate'); b.box(28, 46, 30, 49, 2.4, 'crate'); b.box(40, 52, 42.5, 56, 1.3, 'crate'); b.box(6, 46, 8, 48, 1.3, 'crate');
  b.box(77, 14, 79, 16, 1.3, 'crate'); b.box(77, 44, 79, 46, 1.3, 'crate');
  // užtvaros pasiruošimui
  b.barrier(14, 4, 14.4, 13); b.barrier(14, 26, 14.4, 34); b.barrier(14, 46, 14.4, 56);
  b.barrier(49.6, 4, 50, 13); b.barrier(37, 22, 45, 22.4); b.barrier(53.6, 26, 54, 34); b.barrier(47.6, 46, 48, 56);
  b.barrier(46, 21.5, 48, 22); b.barrier(44, 38, 46, 38.4);
  return {
    id: 'coast', name: { lt: 'Gintaro įlanka', en: 'Amber Bay' }, theme: 'coast',
    sx: b.sx, sz: b.sz, wallH: 6, ceil: 5.4, solids: b.solids, open: b.open,
    sites: [
      { id: 'A', x0: 57, z0: 9, x1: 66, z1: 18, x: 61, y: 0, z: 14.5 },
      { id: 'B', x0: 56, z0: 45, x1: 66, z1: 53, x: 60.5, y: 0, z: 48.5 },
    ],
    spawns: [{ x0: 3, z0: 25, x1: 10, z1: 35 }, { x0: 78, z0: 25, x1: 85, z1: 35 }],
    water: [{ x0: 14, z0: 51, x1: 40, z1: 56 }],
    grass: [{ x0: 24, z0: 4, x1: 30, z1: 8 }, { x0: 51, z0: 18, x1: 55, z1: 22 }, { x0: 48, z0: 28, x1: 53, z1: 32 }, { x0: 49, z0: 51, x1: 54, z1: 56 }, { x0: 4, z0: 14, x1: 7, z1: 20 }],
    hold: {
      A: [p3(68, 7, 1.6), p3(70, 14), p3(57, 19.5), p3(65.5, 21), p3(52, 5)],
      B: [p3(52, 42, 2), p3(70, 40.5), p3(67, 52), p3(60, 40), p3(70, 48)],
      mid: [p3(56, 28), p3(57, 32), p3(70, 30)],
    },
    routes: {
      A: [[p3(9, 9), p3(30, 7), p3(47, 9)], [p3(22, 30), p3(41, 18), p3(47, 9)], [p3(22, 30), p3(36, 27), p3(57, 24)]],
      B: [[p3(9, 50), p3(24, 49), p3(45, 49)], [p3(22, 30), p3(36, 42), p3(45, 49)], [p3(22, 30), p3(37, 34), p3(60, 36)]],
    },
    centre: p3(48, 30),
  };
}
