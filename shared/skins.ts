import type { AnimalId, L } from './animals.ts';
export type Pattern = 'plain' | 'stripes' | 'spots' | 'bands' | 'frost' | 'marble' | 'diamonds' | 'galaxy' | 'runes';
export type Acc = 'none' | 'crown' | 'scarf' | 'armor' | 'amber' | 'flowers' | 'helmet' | 'leaves' | 'goggles';
export interface Skin { name: L; body: number; belly: number; accent: number; dark: number; claw: number; eye: number; pat: Pattern; pc: number; acc: Acc; ac: number; glow?: number }
const s = (lt: string, en: string, body: number, belly: number, accent: number, dark: number, eye: number, pat: Pattern, pc: number, acc: Acc = 'none', ac = 0xe8a02c, claw = 0x2b2622, glow?: number): Skin => ({ name: { lt, en }, body, belly, accent, dark, claw, eye, pat, pc, acc, ac, glow });
/** Po keturias išvaizdas kiekvienam gyvūnui. Visos nemokamos, skiriasi tik vaizdu. */
export const SKINS: Record<AnimalId, Skin[]> = {
  lion: [
    s('Savanos auksas', 'Savannah gold', 0xd29a4a, 0xf0d6a4, 0x7a3d1a, 0x3a2116, 0xf2b01e, 'plain', 0xb67a30),
    s('Gintaro karalius', 'Amber king', 0xe7b25a, 0xffe9bd, 0xd9601a, 0x5b2412, 0x3fc1a8, 'marble', 0xf6cf7c, 'crown', 0xffb52e),
    s('Baltasis žiemkentys', 'White winterer', 0xe9e4da, 0xffffff, 0x9fb4c4, 0x37414c, 0x4aa8e8, 'frost', 0xcfdbe4, 'scarf', 0xb7322c),
    s('Nakties vadas', 'Night warden', 0x2f2b3d, 0x544d6a, 0x7b3fe0, 0x14111f, 0xc08bff, 'runes', 0x9a62ff, 'armor', 0x6c6f86, 0xd8d2ea, 0x9a62ff),
  ],
  cobra: [
    s('Pelkės žaluma', 'Marsh green', 0x71913a, 0xd8d18c, 0x33421b, 0x1f2912, 0xffc21f, 'bands', 0x4c6626),
    s('Koralinė', 'Coral', 0xd9432f, 0xffe2b8, 0x1d1a1c, 0x1d1a1c, 0xfff06a, 'bands', 0x241d20, 'none'),
    s('Mėnesiena', 'Moonlight', 0x5a7fb0, 0xdfeafa, 0x24365c, 0x1a2440, 0xbdf0ff, 'diamonds', 0x9cc3ee, 'amber', 0xffb52e),
    s('Karališka ametistinė', 'Royal amethyst', 0x5c2f86, 0xf1c969, 0xf1c969, 0x271139, 0x7bffcf, 'runes', 0xe8b84a, 'crown', 0xf1c969, 0x2b2622, 0xe08cff),
  ],
  anaconda: [
    s('Upės šešėlis', 'River shadow', 0x64743a, 0xd9cf8b, 0x2a3018, 0x1b1f10, 0xffb84a, 'spots', 0x262c17),
    s('Gintarinė', 'Amber', 0xd58a24, 0xffe2a0, 0x7c3a10, 0x43200c, 0x2fd6b2, 'spots', 0x8a4414, 'amber', 0xffc04a),
    s('Tropinė audra', 'Tropic storm', 0x1f8f8a, 0xc9fbe4, 0xffd23f, 0x0d3c45, 0xffe14a, 'diamonds', 0xf5c63c, 'flowers', 0xff5f8f),
    s('Obsidianas', 'Obsidian', 0x26242e, 0x4a4553, 0xff5a2a, 0x121016, 0xff7a3a, 'marble', 0xd8431c, 'none', 0, 0x2b2622, 0xff5a2a),
  ],
  bear: [
    s('Arktis', 'Arctic', 0xeef1f0, 0xffffff, 0xcfd8dc, 0x2b3036, 0x2a1d14, 'plain', 0xd8e0e4),
    s('Rudasis girinis', 'Forest brown', 0x7a4f30, 0xb98a5c, 0x523219, 0x22150c, 0xe0a54a, 'plain', 0x65401f, 'leaves', 0x6f9a3a),
    s('Žvejų kapitonė', 'Fisher captain', 0xf2efe6, 0xffffff, 0xd4cfc0, 0x2b3036, 0x3b6fa8, 'plain', 0xe0dccd, 'scarf', 0x2f5f9a),
    s('Ledo šarvai', 'Ice plate', 0xa9d3ea, 0xe9f9ff, 0x5aa4cf, 0x24465e, 0x8ff4ff, 'frost', 0xe9fbff, 'armor', 0x5b88a8, 0xdff6ff, 0x7fe8ff),
  ],
  eagle: [
    s('Pajūrio erelis', 'Coastal eagle', 0x5d4028, 0xefe6d6, 0xf4eee2, 0x2b1c11, 0xffc638, 'plain', 0x4a3220),
    s('Auksasparnis', 'Goldwing', 0xb9802c, 0xffe6ae, 0xffd15c, 0x55330e, 0x36bfa8, 'stripes', 0x8c5a18, 'amber', 0xffb52e),
    s('Audrų paukštis', 'Stormbird', 0x3b4f6e, 0xb8cbe2, 0xe6f1ff, 0x18233a, 0xffe45c, 'stripes', 0x283852, 'goggles', 0x9c6b3c),
    s('Žarija', 'Ember', 0x8f2417, 0xffb35c, 0xffd35c, 0x340b08, 0xfff07a, 'runes', 0xff8a2a, 'none', 0, 0x2b2622, 0xff8a2a),
  ],
  porcupine: [
    s('Miško sargas', 'Forest guard', 0x54423a, 0xb29a80, 0xefe6d2, 0x2a1f1a, 0x1c1410, 'plain', 0x453530),
    s('Žemuogė', 'Wild strawberry', 0xa03045, 0xf6c9b0, 0xfff2e0, 0x4a1220, 0x2a120f, 'spots', 0xc7475a, 'leaves', 0x5f9a3a),
    s('Šerkšnas', 'Hoarfrost', 0x7f9db3, 0xe6f2fa, 0xf5fdff, 0x35495a, 0x2a6fb0, 'frost', 0xb9d6e8, 'scarf', 0x2c8f86),
    s('Kalvis', 'Blacksmith', 0x35322f, 0x6b625a, 0xff9a3a, 0x181614, 0xffb54a, 'plain', 0x292623, 'helmet', 0x7c7f86, 0x2b2622, 0xff8a2a),
  ],
  rhino: [
    s('Pilkasis', 'Grey one', 0x85868b, 0xa9a7a4, 0xe8dcc2, 0x3b3b40, 0x1d1512, 'plain', 0x727379),
    s('Raudonmolis', 'Red clay', 0xa9593a, 0xd89a72, 0xf2dfb8, 0x4c2417, 0x20120c, 'marble', 0x8f4429, 'flowers', 0xffd24a),
    s('Žalvarinis taranas', 'Brass ram', 0x5e6a70, 0x8b979b, 0xe0a63a, 0x272e32, 0xffd36a, 'plain', 0x4e595f, 'armor', 0xc58a2c),
    s('Perkūnas', 'Thunder', 0x2b3350, 0x4b5a86, 0x9fe8ff, 0x141a2e, 0x9fe8ff, 'runes', 0x6fd6ff, 'none', 0, 0xd8e8ff, 0x6fd6ff),
  ],
  chameleon: [
    s('Lapų žaluma', 'Leaf green', 0x3fae5f, 0xd7ef9a, 0xf0a63a, 0x1b4a30, 0xffb52e, 'stripes', 0x6fd06a),
    s('Saulėlydis', 'Sunset', 0xf0703a, 0xffe08a, 0xb8327a, 0x5a1d3a, 0xffe45c, 'stripes', 0xffa64a, 'goggles', 0x5a3a2a),
    s('Povas', 'Peacock', 0x1f7fb8, 0x9ff0d8, 0x7a3fd0, 0x123a5c, 0xffd23f, 'spots', 0x27d3b0, 'scarf', 0xe8b84a),
    s('Žvaigždynas', 'Constellation', 0x2a2152, 0x5a4aa0, 0xff7ad0, 0x120d2a, 0x9ffbff, 'galaxy', 0xffffff, 'none', 0, 0x2b2622, 0xb58cff),
  ],
  frog: [
    s('Tvenkinio', 'Pond', 0x57b046, 0xeaf0a8, 0x2c6b2f, 0x1a3b1c, 0xff9a2a, 'spots', 0x2f7a33),
    s('Mėlynstrėlė', 'Blue dart', 0x1f6fe0, 0x8fd0ff, 0x0c1530, 0x0c1530, 0x0c1530, 'spots', 0x0f1a3c, 'none'),
    s('Lelija', 'Water lily', 0xf29bb8, 0xfff0f4, 0x5fae6a, 0x6a2f4a, 0x3a1a2a, 'plain', 0xf7b8cc, 'flowers', 0xffffff),
    s('Pelkių žiburys', 'Will-o’-the-wisp', 0x20443f, 0x5effc0, 0x5effc0, 0x0b1f1d, 0xc8ff5e, 'galaxy', 0x8effd8, 'none', 0, 0x2b2622, 0x5effc0),
  ],
  mole: [
    s('Aksominis', 'Velvet', 0x3d3644, 0x6f6472, 0xf0a0a0, 0x1c181f, 0x0b0a0c, 'plain', 0x342e3a),
    s('Kasyklų meistras', 'Mine foreman', 0x6a4c38, 0xa98566, 0xf0b0a0, 0x2c1d14, 0x0b0a0c, 'plain', 0x5a3f2d, 'helmet', 0xf2b52e),
    s('Molio', 'Clay', 0xc8794a, 0xf2c79a, 0xffc0b0, 0x5a2e1a, 0x1a0d08, 'marble', 0xa85f34, 'scarf', 0x2f7f6a),
    s('Kristalų ieškotojas', 'Crystal seeker', 0x2e3f55, 0x5f7f9f, 0x8af0ff, 0x131c28, 0x8af0ff, 'runes', 0x5fd8f0, 'goggles', 0xb08a4a, 0xbff6ff, 0x5fd8f0),
  ],
};

/** Meistriškumo apvadai: keičia karčių, gobto ar kito ryškaus kūno taško spalvą. Kodas = išvaizda + 10 × apvadas. */
export const TRIMS: { name: L; accent: number; pc: number }[] = [
  { name: { lt: 'Įprasta', en: 'Plain' }, accent: 0, pc: 0 }, { name: { lt: 'Varis', en: 'Copper' }, accent: 0xc8622c, pc: 0xe08a4a }, { name: { lt: 'Sidabras', en: 'Silver' }, accent: 0xc9d4dc, pc: 0xeef3f6 }, { name: { lt: 'Auksas', en: 'Gold' }, accent: 0xffbe2e, pc: 0xffe08a },
];
export const skinCode = (v: unknown) => { const n = Math.floor(Number(v)) || 0, b = n % 10, k = Math.floor(n / 10); return n >= 0 && b < 4 && k < TRIMS.length ? n : 0; };
export function skinOf(id: AnimalId, code: number): Skin { const s = SKINS[id][code % 10] ?? SKINS[id][0], k = TRIMS[Math.floor(code / 10)]; return !k || !k.accent ? s : { ...s, accent: k.accent, ac: k.accent, pc: s.pat === 'plain' ? s.pc : k.pc }; }
