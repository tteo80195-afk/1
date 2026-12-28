export type L = { lt: string; en: string };
export type DmgType = 'claw' | 'venom' | 'cold' | 'quill' | 'blunt' | 'sonic';
export type AnimalId = 'lion' | 'cobra' | 'anaconda' | 'bear' | 'eagle' | 'porcupine' | 'rhino' | 'chameleon' | 'frog' | 'mole';

/** Atšokis: d – atstumas (m), t – trukmė (s); be atstumo – įsitvirtina ir gauna mažiau žalos. */
export const HOP: Record<AnimalId, { d: number; t: number }> = { cobra: { d: 3, t: 0.18 }, chameleon: { d: 3, t: 0.18 }, mole: { d: 3, t: 0.18 }, lion: { d: 2.6, t: 0.2 }, anaconda: { d: 2.6, t: 0.2 }, porcupine: { d: 2.6, t: 0.2 }, frog: { d: 3.4, t: 0.26 }, eagle: { d: 2.8, t: 0.2 }, bear: { d: 0, t: 0.45 }, rhino: { d: 0, t: 0.45 } };
export const HOP_CD = 3.5, BRACE = 0.35;

export interface Attack {
  kind: 'melee' | 'ray' | 'proj';
  dmg: number; rate: number; range: number; type: DmgType;
  arc?: number;            // melee: pusė kampo radianais
  pellets?: number; spread?: number; falloff?: number; // ray: nuo kurio nuotolio silpsta
  speed?: number; grav?: number; radius?: number;      // proj
  push?: number;           // lengvas pastūmimas (m/s) pataikius
  wind?: number;           // užmojis: tiek sekundžių priešas turi pasitraukti
  poison?: number; slow?: number; /** nutupdo sklendantį */ down?: boolean;
  name: L;
}
export interface Ability {
  id: string; name: L; desc: L;
  cd: number;        // atsistatymas (s); ypatingajam 0 – jis kraunamas energija
  cast?: number;     // kiek laiko negali pulti
  /** skaičiai, kuriuos naudoja gebėjimo kodas */
  v: Record<string, number>;
}
/** Judėjimo charakteris: laikas iki 90 % greičio (s), stabdymo kelias (m), posūkio spindulys visu greičiu (m). */
export interface Move { t90: number; brake: number; turn: number }
export interface Animal {
  id: AnimalId; name: string; kind: L; role: L; desc: L; weak: L; move: L;
  hp: number; speed: number; mv: Move; r: number; h: number; eye: number; jump: number;
  climb?: number; glide?: boolean; hop?: boolean; sprint?: number; fly?: number; breaker?: number; swim?: number;
  resist: Partial<Record<DmgType, number>>;
  back?: number; front?: number; air?: number; reflect?: number; rear?: number;
  atk: Attack;
  ab: [Ability, Ability, Ability, Ability];
  /** Pataikymo sferos: f – pirmyn, y – aukštis, r – spindulys. */
  hit: { f: number; y: number; r: number; head?: boolean }[];
  snake?: number; // kūno ilgis
  ai: { near: number; far: number; aggr: number };
  color: number;
}
const t = (lt: string, en: string): L => ({ lt, en });

export const ANIMALS: Record<AnimalId, Animal> = {
  lion: {
    id: 'lion', name: 'Rūstas', kind: t('Liūtas', 'Lion'), role: t('Puolėjas', 'Striker'),
    desc: t('Pirmas įšoka, pirmas kanda. Šuoliu prarija atstumą ir baudžia pasimetusius.', 'First in, first to bite. Closes distance with a leap and punishes the isolated.'),
    move: t('Bėgdamas pirmyn 3 s sprintuoja, paskui 2 s pavargęs. Sprinte šuolis toliausias, bet posūkis platus.', 'Sprints for 3 s when running forward, then is tired for 2 s. Longest jump while sprinting, but wide turns.'),
    weak: t('Neturi tolimos atakos. Dygliai jam skauda 15 %, o nuodai 12 % labiau.', 'No ranged attack. Takes 15% more damage from quills and 12% more from venom.'),
    hp: 224, speed: 6.6, sprint: 1.33, mv: { t90: 0.45, brake: 1.4, turn: 3.2 }, r: 0.6, h: 1.35, eye: 1.5, jump: 7,
    resist: { quill: 1.15, venom: 1.12 },
    atk: { kind: 'melee', dmg: 36.26, push: 2.5, rate: 0.52, range: 2.7, wind: 0.12, arc: 0.75, type: 'claw', name: t('Nagų kirtis', 'Claw swipe') },
    ab: [
      { id: 'roar', name: t('Riaumojimas', 'Roar'), desc: t('Kūgiu priešais: priešai 3 s sulėtėja, muša silpniau ir tampa matomi.', 'Cone in front: enemies are slowed, weakened and revealed for 3 s.'), cd: 14, cast: 0.35, v: { range: 13, arc: 0.7, slow: 0.22, weak: 0.18, dur: 3 } },
      { id: 'pounce', name: t('Šuolis', 'Pounce'), desc: t('Šuolis, kur žiūri. Pirmas paliestas priešas gauna žalos ir susvyruoja.', 'Leap where you look. The first enemy touched is hurt and staggered.'), cd: 10, v: { speed: 17, time: 0.5, up: 3.2, dmg: 32, stun: 0.3 } },
      { id: 'mane', name: t('Karčių skydas', 'Mane guard'), desc: t('2,5 s gauni 40 % mažiau žalos ir bėgi greičiau.', 'Take 40% less damage and run faster for 2.5 s.'), cd: 16, v: { dur: 2.5, red: 0.4, haste: 0.12 } },
      { id: 'hunt', name: t('Karaliaus medžioklė', 'King’s hunt'), desc: t('8 s: greitis, smūgiai gydo, artimi priešai matomi pro sienas.', '8 s: speed, attacks heal you, nearby enemies are seen through walls.'), cd: 0, v: { dur: 8, haste: 0.22, heal: 0.4, range: 22 } },
    ],
    hit: [{ f: 0.75, y: 1.15, r: 0.36, head: true }, { f: 0.2, y: 0.85, r: 0.5 }, { f: -0.55, y: 0.8, r: 0.45 }],
    ai: { near: 0, far: 2.2, aggr: 0.9 }, color: 0xd9973b,
  },
  cobra: {
    id: 'cobra', name: 'Šnypštė', kind: t('Kobra', 'Cobra'), role: t('Medžiotoja', 'Marksman'),
    desc: t('Šaudo nuodais iš netikėtų kampų ir nyksta plyšiuose.', 'Spits venom from odd angles and vanishes into cracks.'),
    move: t('Šliaužia tyliai, lipa sienomis, telpa į žemas angas. Puldama pakyla ir tampa aukštesnė.', 'Slithers silently, climbs walls, fits low gaps. Rears up while attacking.'),
    weak: t('Mažai gyvybių. Šaltis ją žaloja 30 % labiau.', 'Low health. Takes 30% more damage from cold.'),
    hp: 129, speed: 6, mv: { t90: 0.1, brake: 0.2, turn: 0.25 }, r: 0.36, h: 0.6, eye: 1.15, jump: 3.4, climb: 3.6, rear: 1.1, swim: 1.1,
    resist: { cold: 1.3, venom: 0.5, blunt: 0.85, quill: 0.8 },
    atk: { kind: 'proj', dmg: 7.32, rate: 0.42, range: 18, speed: 28, falloff: 7, grav: 3, radius: 0.16, poison: 6, type: 'venom', name: t('Nuodų spjūvis', 'Venom spit') },
    ab: [
      { id: 'pool', name: t('Nuodų bala', 'Venom pool'), desc: t('Išspjauna balą, kuri 6 s nuodija ir lėtina priešus.', 'Lobs a pool that poisons and slows enemies for 6 s.'), cd: 15, cast: 0.3, v: { speed: 17, r: 3, dur: 6, dps: 11, slow: 0.2 } },
      { id: 'lunge', name: t('Dūris', 'Lunge'), desc: t('Staigus dūris pirmyn: įkanda ir stipriai apnuodija.', 'A sudden lunge that bites and heavily poisons.'), cd: 9, v: { speed: 18, time: 0.28, up: 0.6, dmg: 30, poison: 20 } },
      { id: 'hood', name: t('Gaubto žybsnis', 'Hood flare'), desc: t('Išskleistas gaubtas apakina į kobrą žiūrinčius priešus.', 'The flared hood blinds enemies looking at the cobra.'), cd: 16, cast: 0.25, v: { range: 15, dur: 1 } },
      { id: 'rain', name: t('Nuodų lietus', 'Venom rain'), desc: t('Nurodytoje vietoje 5 s lyja nuodais.', 'Venom rains on the targeted area for 5 s.'), cd: 0, cast: 0.5, v: { range: 34, r: 6, dur: 5, dps: 29, slow: 0.25 } },
    ],
    hit: [{ f: 0.25, y: 0.42, r: 0.24, head: true }, { f: -0.2, y: 0.24, r: 0.3 }], snake: 3,
    ai: { near: 6, far: 14, aggr: 0.45 }, color: 0x7da33a,
  },
  anaconda: {
    id: 'anaconda', name: 'Vingė', kind: t('Anakonda', 'Anaconda'), role: t('Gaudytoja', 'Catcher'),
    desc: t('Pagauna vieną priešą ir jo nebepaleidžia.', 'Catches one enemy and does not let go.'),
    move: t('Šliaužia lėtai, bet lipa ir įsiropščia į siauras angas. Vandenyje greita.', 'Slow slither, but climbs and squeezes through low gaps. Fast in water.'),
    weak: t('Lėta atvirame lauke: nuo meškos ir raganosio smūgio kūno nepatrauksi. Šaltis žaloja 25 % labiau. Apvijimą nutraukia 55 žalos.', 'Slow in the open; 25% more cold damage. 55 damage breaks her coil.'),
    hp: 262, speed: 5, mv: { t90: 0.55, brake: 0.9, turn: 1.8 }, r: 0.42, h: 0.7, eye: 1.2, jump: 2.6, climb: 3, swim: 1.6,
    resist: { cold: 1.25, blunt: 0.98, claw: 0.86, quill: 0.9 },
    atk: { kind: 'melee', dmg: 29.93, push: 2, rate: 0.55, range: 2.9, wind: 0.12, arc: 0.6, type: 'claw', name: t('Kandis', 'Bite') },
    ab: [
      { id: 'sweep', name: t('Uodegos kirtis', 'Tail sweep'), desc: t('Smūgis aplink save: nubloškia ir sužaloja.', 'Strike around you: knocks back and hurts.'), cd: 11, cast: 0.3, v: { r: 4.2, dmg: 28, push: 9 } },
      { id: 'coil', name: t('Apsivijimas', 'Coil'), desc: t('Puola pirmyn ir apsiveja pirmą priešą: abu nejudate, auka dūsta.', 'Lunge and coil the first enemy: both are held while the victim is crushed.'), cd: 12, v: { speed: 16, time: 0.38, up: 0.5, dps: 34, dur: 1.7, brk: 55 } },
      { id: 'shed', name: t('Išnara', 'Shed skin'), desc: t('Nusimeta odą: palieka jauką, pagyja 45 ir nusiplauna kenksmingus poveikius.', 'Shed your skin: leave a decoy, heal 45 and cleanse effects.'), cd: 18, v: { heal: 45, dur: 8, hp: 60, haste: 0.25, hdur: 1.5 } },
      { id: 'knot', name: t('Gyvas mazgas', 'Living knot'), desc: t('Priešus 9 m spinduliu sutraukia prie savęs ir prikausto.', 'Pulls every enemy within 9 m to you and roots them.'), cd: 0, cast: 0.4, v: { r: 9, root: 1.6, dmg: 35 } },
    ],
    hit: [{ f: 0.4, y: 0.42, r: 0.28, head: true }, { f: -0.2, y: 0.33, r: 0.38 }], snake: 5,
    ai: { near: 0, far: 2.4, aggr: 0.75 }, color: 0x5f7a34,
  },
  bear: {
    id: 'bear', name: 'Ledonė', kind: t('Poliarinė meška', 'Polar bear'), role: t('Sargybinė', 'Guardian'),
    desc: t('Gyvas taranas: kur nori, ten ir durys.', 'A living battering ram: wherever she wants a door, there is one.'),
    move: t('Lėta ir didelė, bet letena ir smūgiu laužo medines sienas.', 'Slow and huge, but smashes wooden walls.'),
    weak: t('Didelis taikinys, į lindynes netelpa. Nuodai žaloja 25 % labiau.', 'Big target, too large for tunnels. Takes 25% more venom damage.'),
    hp: 320, speed: 7.4, mv: { t90: 1, brake: 3, turn: 4.5 }, r: 0.85, h: 1.7, eye: 1.9, jump: 3.7, breaker: 6, swim: 1.15,
    resist: { cold: 0.4, venom: 1.25, quill: 0.92, blunt: 0.93 },
    atk: { kind: 'melee', dmg: 41.19, push: 5, rate: 0.82, range: 3, wind: 0.34, arc: 0.85, type: 'claw', name: t('Letena', 'Paw slam') },
    ab: [
      { id: 'icewall', name: t('Ledo siena', 'Ice wall'), desc: t('Pastato ledo sieną, kuri stovi 9 s arba kol sudaužoma.', 'Raises an ice wall for 9 s or until smashed.'), cd: 18, cast: 0.3, v: { range: 9, w: 6, h: 2.8, hp: 200, dur: 9 } },
      { id: 'smash', name: t('Taranas', 'Smash'), desc: t('Puola pirmyn, išlaužia sienas, pirmą priešą nubloškia ir apsvaigina.', 'Rush forward through wooden walls; the first enemy is thrown and stunned.'), cd: 11, v: { speed: 14, time: 0.5, up: 0.8, dmg: 38, stun: 0.55, push: 7 } },
      { id: 'breath', name: t('Speigo kvapas', 'Frost breath'), desc: t('Šaltis kūgiu: žaloja ir 2,5 s stipriai sulėtina.', 'A cone of cold: damages and heavily slows for 2.5 s.'), cd: 13, cast: 0.35, v: { range: 9, arc: 0.55, dmg: 25, slow: 0.45, dur: 2.5 } },
      { id: 'blizzard', name: t('Poliarinė naktis', 'Polar night'), desc: t('Aplink ją 7 s siaučia pūga: lėtina, žaloja ir slepia nuo tolimų akių.', 'A blizzard follows her for 7 s: slows, hurts and hides from distant eyes.'), cd: 0, v: { r: 8, dur: 7, dps: 17, slow: 0.35 } },
    ],
    hit: [{ f: 1.05, y: 1.3, r: 0.42, head: true }, { f: 0.35, y: 1, r: 0.72 }, { f: -0.6, y: 1, r: 0.75 }],
    ai: { near: 0, far: 2.4, aggr: 0.7 }, color: 0xeef3f7,
  },
  eagle: {
    id: 'eagle', name: 'Skliautas', kind: t('Erelis', 'Eagle'), role: t('Žvalgas', 'Scout'),
    desc: t('Mato visą lauką ir smogia iš viršaus.', 'Sees the whole field and strikes from above.'),
    move: t('Laikyk šuolį: plasnoja aukštyn, paskui sklando. Ore greitesnis.', 'Hold jump: flaps up, then glides. Faster in the air.'),
    weak: t('Ore gauna 20 % daugiau žalos. Varlės burbulas ir chameleono liežuvis nutupdo 1,5 s, šaltis sparnus kausto.', 'Takes 20% more damage while airborne. The frog’s bubble and the chameleon’s tongue ground him for 1.5 s; cold bites his wings.'),
    hp: 156, speed: 4.6, fly: 9, mv: { t90: 0.2, brake: 0.4, turn: 0.9 }, r: 0.45, h: 1.1, eye: 1.4, jump: 6.4, glide: true, air: 1.2,
    resist: { cold: 1.2 },
    atk: { kind: 'ray', dmg: 8.38, rate: 0.23, range: 18, pellets: 1, spread: 0.018, falloff: 8, type: 'quill', name: t('Plunksnų ašmenys', 'Feather blades') },
    ab: [
      { id: 'gust', name: t('Vėjo gūsis', 'Gust'), desc: t('Sparnų mostas nubloškia priešus ir nupučia sviedinius.', 'A wingbeat throws enemies back and blows away projectiles.'), cd: 12, cast: 0.25, v: { range: 10, arc: 0.75, push: 11, dmg: 12 } },
      { id: 'dive', name: t('Nėrimas', 'Dive'), desc: t('Neria, kur žiūri; pirmas paliestas gauna stiprų smūgį.', 'Dive where you look; the first enemy touched takes a heavy hit.'), cd: 10, v: { speed: 21, time: 0.5, up: 0, dmg: 38, slow: 0.3 } },
      { id: 'keen', name: t('Akylumas', 'Keen eye'), desc: t('Banga 30 m: visi priešai 2,5 s matomi komandai.', 'A 30 m pulse: every enemy is revealed to the team for 2.5 s.'), cd: 20, v: { r: 30, dur: 2.5 } },
      { id: 'storm', name: t('Audros sparnai', 'Storm wings'), desc: t('8 s skraido laisvai, plunksnos sproginėja.', '8 s of free flight with exploding feathers.'), cd: 0, v: { dur: 8, r: 2.2, dmg: 9 } },
    ],
    hit: [{ f: 0.35, y: 1, r: 0.24, head: true }, { f: 0, y: 0.65, r: 0.42 }],
    ai: { near: 6, far: 13, aggr: 0.45 }, color: 0x6b4a2f,
  },
  porcupine: {
    id: 'porcupine', name: 'Adatis', kind: t('Dygliuotis', 'Porcupine'), role: t('Tvirtovė', 'Anchor'),
    desc: t('Laiko kampą ir baudžia kiekvieną, kas priartėja.', 'Holds an angle and punishes anyone who comes close.'),
    move: t('Trepsi lėtokai, bet susisukęs į kamuolį rieda greitai.', 'Waddles slowly but rolls fast when curled up.'),
    weak: t('Silpnas toli. Šaltis žaloja 25 % labiau.', 'Weak at range. Takes 25% more cold damage.'),
    hp: 201, speed: 4.6, mv: { t90: 0.25, brake: 0.25, turn: 0.6 }, r: 0.55, h: 1, eye: 1.3, jump: 4.1, reflect: 6,
    resist: { blunt: 0.88, venom: 0.85, cold: 1.25 },
    atk: { kind: 'ray', dmg: 5.71, rate: 0.75, range: 12, pellets: 7, spread: 0.055, falloff: 6, type: 'quill', name: t('Dyglių pliūpsnis', 'Quill burst') },
    ab: [
      { id: 'trap', name: t('Dyglių spąstai', 'Quill trap'), desc: t('Paslepia spąstus: užlipęs priešas sužalotas, sulėtintas ir matomas.', 'Hides a trap: whoever steps on it is hurt, slowed and revealed.'), cd: 14, cast: 0.25, v: { r: 1.6, dmg: 38, slow: 0.45, dur: 2.5, life: 90 } },
      { id: 'roll', name: t('Kamuolys', 'Roll'), desc: t('1,6 s rieda greitai, gauna perpus mažiau žalos ir bado paliestus.', 'Roll fast for 1.6 s, take half damage and prick anyone touched.'), cd: 11, v: { speed: 10.5, time: 1.6, red: 0.5, dmg: 24 } },
      { id: 'snipe', name: t('Taiklus dyglys', 'Long quill'), desc: t('Vienas ilgas dyglys toli ir tiksliai.', 'One long quill, far and precise.'), cd: 10, cast: 0.45, v: { range: 26, dmg: 45 } },
      { id: 'needles', name: t('Adatų audra', 'Needle storm'), desc: t('3 s šaudo dygliais į visas puses.', 'Fires quills in all directions for 3 s.'), cd: 0, v: { dur: 3, r: 9, dps: 48 } },
    ],
    hit: [{ f: 0.55, y: 0.5, r: 0.26, head: true }, { f: -0.05, y: 0.55, r: 0.55 }],
    ai: { near: 2, far: 7, aggr: 0.5 }, color: 0x4a3d35,
  },
  rhino: {
    id: 'rhino', name: 'Dundis', kind: t('Raganosis', 'Rhino'), role: t('Taranas', 'Bruiser'),
    desc: t('Kuo ilgiau bėga, tuo sunkiau sustabdyti.', 'The longer he runs, the harder he is to stop.'),
    move: t('Įsibėgėja tiesiai, posūkiuose praranda greitį.', 'Builds momentum in a straight line, loses it in turns.'),
    weak: t('Iš nugaros gauna 30 % daugiau žalos, iš priekio – 15 % mažiau. Nuodai žaloja 20 % labiau.', 'Takes 30% more damage from behind, 15% less from the front. Takes 20% more venom damage.'),
    hp: 305, speed: 8.8, mv: { t90: 1.4, brake: 4.2, turn: 8 }, r: 0.85, h: 1.6, eye: 1.8, jump: 3.6, breaker: 5, back: 1.3, front: 0.85,
    resist: { claw: 0.95, venom: 1.2, quill: 0.8 },
    atk: { kind: 'melee', dmg: 37.09, push: 5, rate: 0.75, range: 2.9, wind: 0.34, arc: 0.55, type: 'blunt', name: t('Rago dūris', 'Horn jab') },
    ab: [
      { id: 'stomp', name: t('Trypimas', 'Stomp'), desc: t('Drebina žemę 5,5 m aplink: žaloja ir lėtina.', 'Shakes the ground 5.5 m around: damages and slows.'), cd: 12, cast: 0.35, v: { r: 5.5, dmg: 28, slow: 0.4, dur: 2 } },
      { id: 'charge', name: t('Įsiutęs bėgis', 'Charge'), desc: t('Trumpai kasa žemę, tada lekia tiesiai: laužo medines sienas ir trenkia visiems. Rėžęsis į mūrą pats apsvaigsta.', 'Paws the ground, then runs straight: breaks wooden walls and hits everyone. Hitting stone stuns him instead.'), cd: 11, v: { wind: 0.45, wall: 1.2, speed: 14.5, time: 0.9, up: 0, dmg: 40, push: 9, stun: 0.35 } },
      { id: 'hide', name: t('Storaodis', 'Thick hide'), desc: t('Sau ir artimiems draugams duoda 35 laikinų šarvų 6 s.', 'Gives you and nearby allies 35 temporary armour for 6 s.'), cd: 18, v: { r: 8, amt: 35, dur: 6 } },
      { id: 'stampede', name: t('Banda', 'Stampede'), desc: t('Priekyje pralekia dulkių banda: trenkia ir nubloškia.', 'A herd of dust thunders ahead: hits and throws enemies.'), cd: 0, cast: 0.5, v: { speed: 18, range: 30, r: 3, dmg: 65, push: 9, stun: 0.6 } },
    ],
    hit: [{ f: 1.1, y: 1.05, r: 0.42, head: true }, { f: 0.35, y: 1, r: 0.72 }, { f: -0.55, y: 1, r: 0.74 }],
    ai: { near: 0, far: 2.3, aggr: 0.8 }, color: 0x7d7f86,
  },
  chameleon: {
    id: 'chameleon', name: 'Mirga', kind: t('Chameleonas', 'Chameleon'), role: t('Apgavikas', 'Trickster'),
    desc: t('Stovi vietoje – jo nėra. Paskui liežuvis.', 'Stands still and is not there. Then comes the tongue.'),
    move: t('Lipa bet kuria siena. Sustojęs po 1,2 s susilieja su aplinka.', 'Climbs any wall. Blends in after standing still for 1.2 s.'),
    weak: t('Trapus. Garsas (riaumojimas, drebėjimas) nuplėšia slaptumą ir žaloja 20 % labiau.', 'Fragile. Sonic effects strip the camouflage and hurt 20% more.'),
    hp: 154, speed: 5.2, mv: { t90: 0.12, brake: 0.15, turn: 0.4 }, r: 0.45, h: 0.95, eye: 1.25, jump: 5.6, climb: 4.2,
    resist: { sonic: 1.2, claw: 0.88, venom: 0.9 },
    atk: { kind: 'ray', dmg: 22.98, rate: 0.55, range: 9, pellets: 1, spread: 0, falloff: 9, type: 'blunt', name: t('Liežuvio pliaukštelėjimas', 'Tongue lash') },
    ab: [
      { id: 'burst', name: t('Spalvų sprogimas', 'Colour burst'), desc: t('Mesta dažų pūslė sprogsta ir apakina.', 'A thrown paint bubble bursts and blinds.'), cd: 15, cast: 0.25, v: { speed: 20, r: 6, dur: 1.2 } },
      { id: 'hook', name: t('Liežuvio kablys', 'Tongue hook'), desc: t('Pagauna priešą iki 16 m ir pritraukia.', 'Grabs an enemy up to 16 m away and pulls them in.'), cd: 12, cast: 0.3, v: { range: 16, dmg: 18, pull: 15 } },
      { id: 'veil', name: t('Nematomumas', 'Veil'), desc: t('4 s nematomas net judėdamas. Ataka nutraukia.', 'Invisible for 4 s even while moving. Attacking breaks it.'), cd: 18, v: { dur: 4, haste: 0.15 } },
      { id: 'rainbow', name: t('Vaivorykštė', 'Rainbow'), desc: t('Visa komanda 5 s nematoma, o priešai 1 s apakę.', 'The whole team is invisible for 5 s and enemies in view are blinded for 1 s.'), cd: 0, v: { dur: 5, r: 25, blind: 1 } },
    ],
    hit: [{ f: 0.5, y: 0.65, r: 0.24, head: true }, { f: 0, y: 0.5, r: 0.36 }],
    ai: { near: 4, far: 8, aggr: 0.5 }, color: 0x3fae7a,
  },
  frog: {
    id: 'frog', name: 'Kūdra', kind: t('Varlė', 'Frog'), role: t('Gydytoja', 'Healer'),
    desc: t('Gydo savus, klampina svetimus ir niekada nestovi vietoje.', 'Heals friends, bogs down foes and never stands still.'),
    move: t('Šokinėja aukštai, ore gali atsispirti dar kartą. Vandenyje greita.', 'Jumps high and can jump again in mid-air. Fast in water.'),
    weak: t('Viena silpna. Nuodai žaloja 20 %, o nagai ir kandžiai 8 % labiau.', 'Weak alone. Takes 20% more venom and 8% more claw damage.'),
    hp: 154, speed: 7, mv: { t90: 0.05, brake: 0.3, turn: 0.2 }, r: 0.45, h: 0.8, eye: 1.25, jump: 8.4, hop: true, swim: 1.2,
    resist: { claw: 1.08, venom: 1.2, quill: 0.88 },
    atk: { kind: 'proj', dmg: 13.14, rate: 0.38, range: 17, speed: 24, falloff: 8, grav: 7, radius: 0.24, slow: 0.12, down: true, type: 'blunt', name: t('Lipnus burbulas', 'Sticky bubble') },
    ab: [
      { id: 'fog', name: t('Pelkės rūkas', 'Marsh fog'), desc: t('Mestas rūko kamuolys 9 s užstoja vaizdą.', 'A thrown ball of fog blocks vision for 9 s.'), cd: 16, cast: 0.25, v: { speed: 19, r: 3.6, dur: 9 } },
      { id: 'pond', name: t('Gydanti kūdra', 'Healing pond'), desc: t('Aplink ją 4 s atsiranda kūdra, gydanti draugus.', 'A pond around her heals allies for 4 s.'), cd: 16, v: { r: 4.5, dur: 4, hps: 12 } },
      { id: 'mud', name: t('Klampynė', 'Mire'), desc: t('Mestas purvas 5 s prilipdo priešus prie žemės.', 'Thrown mud bogs enemies down for 5 s.'), cd: 14, cast: 0.25, v: { speed: 18, r: 3.2, dur: 5, slow: 0.4 } },
      { id: 'chorus', name: t('Didysis kvarksmas', 'Great chorus'), desc: t('Visa komanda pagyja 75 ir 4 s bėga greičiau.', 'The whole team heals 75 and runs faster for 4 s.'), cd: 0, v: { heal: 75, haste: 0.2, dur: 4 } },
    ],
    hit: [{ f: 0.25, y: 0.62, r: 0.26, head: true }, { f: -0.05, y: 0.4, r: 0.38 }],
    ai: { near: 6, far: 12, aggr: 0.35 }, color: 0x4fae4a,
  },
  mole: {
    id: 'mole', name: 'Rausis', kind: t('Kurmis', 'Mole'), role: t('Kasėjas', 'Digger'),
    desc: t('Ateina iš ten, kur sienos nesaugo.', 'Comes from where walls offer no protection.'),
    move: t('Paviršiuje lėtas, bet išsirausia po sienomis. Telpa į žemas angas.', 'Slow above ground, but burrows under walls. Fits low gaps.'),
    weak: t('Prastai mato. Garsas žaloja 25 % labiau.', 'Poor sight. Takes 25% more sonic damage.'),
    hp: 231, speed: 5, mv: { t90: 0.15, brake: 0.21, turn: 0.8 }, r: 0.45, h: 0.75, eye: 1.2, jump: 2.6,
    resist: { sonic: 1.25, blunt: 0.9 },
    atk: { kind: 'melee', dmg: 26.90, push: 1, rate: 0.34, range: 2.5, arc: 0.65, type: 'claw', name: t('Kastuvai', 'Digging claws') },
    ab: [
      { id: 'mound', name: t('Kurmiarausis', 'Molehill'), desc: t('Paslėptas kauburys išsprogsta po priešu ir išmeta jį aukštyn.', 'A hidden mound erupts under an enemy and throws them up.'), cd: 14, cast: 0.25, v: { r: 1.8, dmg: 34, up: 8, life: 90 } },
      { id: 'burrow', name: t('Rausimasis', 'Burrow'), desc: t('2,2 s neria po žeme: nepažeidžiamas, pralenda po sienomis. Išnirdamas trenkia.', 'Dive underground for 2.2 s: untouchable, passes under walls, hits on emerging.'), cd: 13, v: { speed: 8.6, time: 2.2, r: 2.6, dmg: 28 } },
      { id: 'sense', name: t('Virpesių pojūtis', 'Tremor sense'), desc: t('5 s jaučia visus judančius priešus 24 m spinduliu.', 'Senses every moving enemy within 24 m for 5 s.'), cd: 18, v: { r: 24, dur: 5 } },
      { id: 'quake', name: t('Žemės griūtis', 'Cave-in'), desc: t('Žemė prasiveria linija iki 22 m: žaloja ir apsvaigina.', 'The ground opens in a 22 m line: damages and stuns.'), cd: 0, cast: 0.5, v: { range: 22, w: 3, dmg: 55, stun: 1.1 } },
    ],
    hit: [{ f: 0.45, y: 0.42, r: 0.26, head: true }, { f: -0.05, y: 0.42, r: 0.42 }],
    ai: { near: 0, far: 2, aggr: 0.7 }, color: 0x3b3340,
  },
};
export const ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[];

/** Priedai už gintaro lašus: trys vietos, po du laipsnius. Galioja, kol gyvūnas gyvas. */
export interface Item { id: string; slot: 0 | 1 | 2; lvl: 1 | 2; cost: number; name: L; desc: L }
export const SLOTS: L[] = [t('Oda', 'Hide'), t('Nagas', 'Claw'), t('Instinktas', 'Instinct')];
export const ITEMS: Item[] = [
  { id: 'oda', slot: 0, lvl: 1, cost: 2, name: t('Stora oda', 'Tough hide'), desc: t('+12 % gyvybių', '+12% health') },
  { id: 'sarvas', slot: 0, lvl: 2, cost: 4, name: t('Gintaro šarvas', 'Amber shell'), desc: t('25 skydo; atsikuria po 8 s be žalos', '25 shield; returns after 8 s without damage') },
  { id: 'nagai', slot: 1, lvl: 1, cost: 2, name: t('Aštrūs nagai', 'Keen claws'), desc: t('+8 % pagrindinės atakos žalos', '+8% basic attack damage') },
  { id: 'luzis', slot: 1, lvl: 2, cost: 4, name: t('Lūžio nagai', 'Breaker claws'), desc: t('Ataka pralaužia medines sienas', 'Attacks smash wooden walls') },
  { id: 'kraujas', slot: 2, lvl: 1, cost: 2, name: t('Greitas kraujas', 'Quick blood'), desc: t('Gebėjimai atsistato 10 % greičiau', 'Abilities return 10% sooner') },
  { id: 'uosle', slot: 2, lvl: 2, cost: 4, name: t('Uoslė', 'Scent'), desc: t('Matai priešų pėdsakus, paliktus per 6 s', 'See enemy tracks up to 6 s old') },
];
/** Gintaro lašai: pralaimėjusiems duodama daugiau, kad mačas neišsispręstų per anksti. */
export const DROPS = { start: 4, win: 3, loss: [4, 5, 6], hatch: 1, cap: 12 };
/** Ypatingojo energija (0–100). */
export const ENERGY = { dmg: 1 / 5, kill: 15, assist: 8, egg: 10, max: 100 };
