import { fromGrid, type MapDef } from './builder.ts';
import { COAST, ICE, JUNGLE, LESSON, RANGE } from './layouts.ts';
export type { MapDef } from './builder.ts';
const t = (lt: string, en: string) => ({ lt, en });
export const MAPS: Record<string, () => MapDef> = {
  coast: () => fromGrid({ id: 'coast', name: t('Gintaro įlanka', 'Amber Bay'), theme: 'coast', layout: COAST, sites: [t('Kopų lizdas', 'Dune nest'), t('Molo lizdas', 'Pier nest')] }),
  ice: () => fromGrid({ id: 'ice', name: t('Šerkšno uostas', 'Rimefrost Harbour'), theme: 'ice', layout: ICE, sites: [t('Ledyno lizdas', 'Glacier nest'), t('Doko lizdas', 'Dock nest')] }),
  jungle: () => fromGrid({ id: 'jungle', name: t('Samanų šventykla', 'Moss Temple'), theme: 'jungle', layout: JUNGLE, sites: [t('Vartų lizdas', 'Gate nest'), t('Šaknų lizdas', 'Root nest')] }),
  pamoka: () => { const m = fromGrid({ id: 'pamoka', name: t('Pamoka', 'Lesson'), theme: 'coast', layout: LESSON, sites: [t('Kopų lizdas', 'Dune nest'), t('', '')] }); m.centre = { x: 56, y: 0, z: 9 }; return m; },
  range: () => { const m = fromGrid({ id: 'range', name: t('Poligonas', 'Training range'), theme: 'range', layout: RANGE }); m.targets = [[44, 0, 13], [54, 0, 16], [40, 0, 24], [50, 0, 28], [36, 0, 34], [58, 0, 36]].map(([x, y, z]) => ({ x, y, z })); return m; },
};
/** Žemėlapiai, kuriuos galima rinktis mačui. */
export const MAP_IDS = ['coast', 'ice', 'jungle'];
