import type { MapDef } from './builder.ts';
import { coast } from './coast.ts';
export type { MapDef } from './builder.ts';
export const MAPS: Record<string, () => MapDef> = { coast };
export const MAP_IDS = ['coast'];
