export type L = { lt: string; en: string };
export type DmgType = 'claw' | 'venom' | 'cold' | 'quill' | 'blunt' | 'sonic';
export type AnimalId = 'lion' | 'cobra' | 'anaconda' | 'bear' | 'eagle' | 'porcupine' | 'rhino' | 'chameleon' | 'frog' | 'mole';

export interface Attack {
  kind: 'melee' | 'ray' | 'proj';
  dmg: number; rate: number; range: number; type: DmgType;
  arc?: number;            // melee: pusė kampo radianais
  pellets?: number; spread?: number; falloff?: number; // ray: nuo kurio nuotolio silpsta
  speed?: number; grav?: number; radius?: number;      // proj
  poison?: number; slow?: number;
  head: number;
  name: L;
}
export interface Ability {
  id: string; name: L; desc: L;
  cd: number;        // atsistatymas (s); klasikiniame režime – tik nemokamam E
  charges: number; price: number; // price 0 – nemokamas (parašinis)
  cast?: number;     // kiek laiko negali pulti
  /** skaičiai, kuriuos naudoja gebėjimo kodas */
  v: Record<string, number>;
}
export interface Animal {
  id: AnimalId; name: string; kind: L; role: L; desc: L; weak: L; move: L;
  hp: number; speed: number; accel: number; r: number; h: number; eye: number; jump: number;
  climb?: number; glide?: boolean; hop?: boolean; momentum?: number; pounce?: number; breaker?: number; swim?: boolean;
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
    move: t('Šuoliuoja: įsibėgėjęs lekia greičiau, pašokęs skrieja toli pirmyn.', 'Bounds: speeds up over distance and long-jumps forward.'),
    weak: t('Neturi tolimos atakos. Dygliai jam skauda 15 % labiau.', 'No ranged attack. Takes 15% more damage from quills.'),
    hp: 135, speed: 6.3, accel: 42, r: 0.6, h: 1.35, eye: 1.5, jump: 7, momentum: 1.16, pounce: 1.3,
    resist: { quill: 1.15 },
    atk: { kind: 'melee', dmg: 34, rate: 0.52, range: 2.7, arc: 0.75, type: 'claw', head: 1, name: t('Nagų kirtis', 'Claw swipe') },
    ab: [
      { id: 'roar', name: t('Riaumojimas', 'Roar'), desc: t('Kūgiu priešais: priešai 3 s sulėtėja, muša silpniau ir tampa matomi.', 'Cone in front: enemies are slowed, weakened and revealed for 3 s.'), cd: 14, charges: 1, price: 300, cast: 0.35, v: { range: 13, arc: 0.7, slow: 0.3, weak: 0.25, dur: 3 } },
      { id: 'pounce', name: t('Šuolis', 'Pounce'), desc: t('Šuolis, kur žiūri. Pirmas paliestas priešas gauna žalos ir susvyruoja.', 'Leap where you look. The first enemy touched is hurt and staggered.'), cd: 10, charges: 1, price: 0, v: { speed: 17, time: 0.5, up: 3.2, dmg: 32, stun: 0.3 } },
      { id: 'mane', name: t('Karčių skydas', 'Mane guard'), desc: t('2,5 s gauni 40 % mažiau žalos ir bėgi greičiau.', 'Take 40% less damage and run faster for 2.5 s.'), cd: 16, charges: 1, price: 250, v: { dur: 2.5, red: 0.4, haste: 0.12 } },
      { id: 'hunt', name: t('Karaliaus medžioklė', 'King’s hunt'), desc: t('8 s: greitis, smūgiai gydo, artimi priešai matomi pro sienas.', '8 s: speed, attacks heal you, nearby enemies are seen through walls.'), cd: 0, charges: 0, price: 7, v: { dur: 8, haste: 0.22, heal: 0.4, range: 22 } },
    ],
    hit: [{ f: 0.75, y: 1.15, r: 0.36, head: true }, { f: 0.2, y: 0.85, r: 0.5 }, { f: -0.55, y: 0.8, r: 0.45 }],
    ai: { near: 0, far: 2.2, aggr: 0.9 }, color: 0xd9973b,
  },
  cobra: {
    id: 'cobra', name: 'Šnypštė', kind: t('Kobra', 'Cobra'), role: t('Medžiotoja', 'Marksman'),
    desc: t('Šaudo nuodais iš netikėtų kampų ir nyksta plyšiuose.', 'Spits venom from odd angles and vanishes into cracks.'),
    move: t('Šliaužia tyliai, lipa sienomis, telpa į žemas angas. Puldama pakyla ir tampa aukštesnė.', 'Slithers silently, climbs walls, fits low gaps. Rears up while attacking.'),
    weak: t('Mažai gyvybių. Šaltis ją žaloja 30 % labiau.', 'Low health. Takes 30% more damage from cold.'),
    hp: 90, speed: 5.9, accel: 36, r: 0.36, h: 0.6, eye: 1.15, jump: 5.2, climb: 3.6, rear: 1.1, swim: true,
    resist: { cold: 1.3, venom: 0.5 },
    atk: { kind: 'proj', dmg: 21, rate: 0.42, range: 45, speed: 40, grav: 3, radius: 0.16, poison: 6, type: 'venom', head: 1.5, name: t('Nuodų spjūvis', 'Venom spit') },
    ab: [
      { id: 'pool', name: t('Nuodų bala', 'Venom pool'), desc: t('Išspjauna balą, kuri 6 s nuodija ir lėtina priešus.', 'Lobs a pool that poisons and slows enemies for 6 s.'), cd: 15, charges: 2, price: 200, cast: 0.3, v: { speed: 17, r: 3, dur: 6, dps: 14, slow: 0.2 } },
      { id: 'lunge', name: t('Dūris', 'Lunge'), desc: t('Staigus dūris pirmyn: įkanda ir stipriai apnuodija.', 'A sudden lunge that bites and heavily poisons.'), cd: 9, charges: 1, price: 0, v: { speed: 18, time: 0.28, up: 0.6, dmg: 30, poison: 20 } },
      { id: 'hood', name: t('Gaubto žybsnis', 'Hood flare'), desc: t('Išskleistas gaubtas apakina į kobrą žiūrinčius priešus.', 'The flared hood blinds enemies looking at the cobra.'), cd: 16, charges: 1, price: 250, cast: 0.25, v: { range: 17, dur: 1.7 } },
      { id: 'rain', name: t('Nuodų lietus', 'Venom rain'), desc: t('Nurodytoje vietoje 5 s lyja nuodais.', 'Venom rains on the targeted area for 5 s.'), cd: 0, charges: 0, price: 7, cast: 0.5, v: { range: 34, r: 6, dur: 5, dps: 34, slow: 0.25 } },
    ],
    hit: [{ f: 0.25, y: 0.42, r: 0.24, head: true }, { f: -0.2, y: 0.24, r: 0.3 }], snake: 3,
    ai: { near: 9, far: 20, aggr: 0.45 }, color: 0x7da33a,
  },
  anaconda: {
    id: 'anaconda', name: 'Vingė', kind: t('Anakonda', 'Anaconda'), role: t('Gaudytoja', 'Catcher'),
    desc: t('Pagauna vieną priešą ir jo nebepaleidžia.', 'Catches one enemy and does not let go.'),
    move: t('Šliaužia lėtai, bet lipa ir įsiropščia į siauras angas. Vandenyje greita.', 'Slow slither, but climbs and squeezes through low gaps. Fast in water.'),
    weak: t('Lėta atvirame lauke, šaltis žaloja 25 % labiau. Apvijimą nutraukia 55 žalos.', 'Slow in the open; 25% more cold damage. 55 damage breaks her coil.'),
    hp: 165, speed: 5.6, accel: 30, r: 0.42, h: 0.7, eye: 1.2, jump: 5, climb: 3, swim: true,
    resist: { cold: 1.25, blunt: 0.85 },
    atk: { kind: 'melee', dmg: 31, rate: 0.55, range: 2.9, arc: 0.6, type: 'claw', head: 1, name: t('Kandis', 'Bite') },
    ab: [
      { id: 'sweep', name: t('Uodegos kirtis', 'Tail sweep'), desc: t('Smūgis aplink save: nubloškia ir sužaloja.', 'Strike around you: knocks back and hurts.'), cd: 11, charges: 1, price: 200, cast: 0.3, v: { r: 4.2, dmg: 28, push: 9 } },
      { id: 'coil', name: t('Apsivijimas', 'Coil'), desc: t('Puola pirmyn ir apsiveja pirmą priešą: abu nejudate, auka dūsta.', 'Lunge and coil the first enemy: both are held while the victim is crushed.'), cd: 12, charges: 1, price: 0, v: { speed: 16, time: 0.38, up: 0.5, dps: 34, dur: 1.7, brk: 55 } },
      { id: 'shed', name: t('Išnara', 'Shed skin'), desc: t('Nusimeta odą: palieka jauką, pagyja 45 ir nusiplauna kenksmingus poveikius.', 'Shed your skin: leave a decoy, heal 45 and cleanse effects.'), cd: 18, charges: 1, price: 300, v: { heal: 45, dur: 8, hp: 60, haste: 0.25, hdur: 1.5 } },
      { id: 'knot', name: t('Gyvas mazgas', 'Living knot'), desc: t('Priešus 9 m spinduliu sutraukia prie savęs ir prikausto.', 'Pulls every enemy within 9 m to you and roots them.'), cd: 0, charges: 0, price: 7, cast: 0.4, v: { r: 9, root: 1.6, dmg: 35 } },
    ],
    hit: [{ f: 0.4, y: 0.42, r: 0.28, head: true }, { f: -0.2, y: 0.33, r: 0.38 }], snake: 5,
    ai: { near: 0, far: 2.4, aggr: 0.75 }, color: 0x5f7a34,
  },
  bear: {
    id: 'bear', name: 'Ledonė', kind: t('Poliarinė meška', 'Polar bear'), role: t('Sargybinė', 'Guardian'),
    desc: t('Gyvas taranas: kur nori, ten ir durys.', 'A living battering ram: wherever she wants a door, there is one.'),
    move: t('Lėta ir didelė, bet letena ir smūgiu laužo medines sienas.', 'Slow and huge, but smashes wooden walls.'),
    weak: t('Didelis taikinys, į lindynes netelpa. Nuodai žaloja 25 % labiau.', 'Big target, too large for tunnels. Takes 25% more venom damage.'),
    hp: 210, speed: 5.2, accel: 24, r: 0.85, h: 1.7, eye: 1.9, jump: 5.4, breaker: 6, swim: true,
    resist: { cold: 0.4, venom: 1.25 },
    atk: { kind: 'melee', dmg: 46, rate: 0.82, range: 3, arc: 0.85, type: 'claw', head: 1, name: t('Letena', 'Paw slam') },
    ab: [
      { id: 'icewall', name: t('Ledo siena', 'Ice wall'), desc: t('Pastato ledo sieną, kuri stovi 9 s arba kol sudaužoma.', 'Raises an ice wall for 9 s or until smashed.'), cd: 18, charges: 1, price: 300, cast: 0.3, v: { range: 9, w: 6, h: 2.8, hp: 200, dur: 9 } },
      { id: 'smash', name: t('Taranas', 'Smash'), desc: t('Puola pirmyn, išlaužia sienas, pirmą priešą nubloškia ir apsvaigina.', 'Rush forward through wooden walls; the first enemy is thrown and stunned.'), cd: 11, charges: 1, price: 0, v: { speed: 14, time: 0.5, up: 0.8, dmg: 38, stun: 0.55, push: 7 } },
      { id: 'breath', name: t('Speigo kvapas', 'Frost breath'), desc: t('Šaltis kūgiu: žaloja ir 2,5 s stipriai sulėtina.', 'A cone of cold: damages and heavily slows for 2.5 s.'), cd: 13, charges: 1, price: 250, cast: 0.35, v: { range: 9, arc: 0.55, dmg: 25, slow: 0.45, dur: 2.5 } },
      { id: 'blizzard', name: t('Poliarinė naktis', 'Polar night'), desc: t('Aplink ją 7 s siaučia pūga: lėtina, žaloja ir slepia nuo tolimų akių.', 'A blizzard follows her for 7 s: slows, hurts and hides from distant eyes.'), cd: 0, charges: 0, price: 8, v: { r: 8, dur: 7, dps: 17, slow: 0.35 } },
    ],
    hit: [{ f: 1.05, y: 1.3, r: 0.42, head: true }, { f: 0.35, y: 1, r: 0.72 }, { f: -0.6, y: 1, r: 0.75 }],
    ai: { near: 0, far: 2.4, aggr: 0.7 }, color: 0xeef3f7,
  },
  eagle: {
    id: 'eagle', name: 'Skliautas', kind: t('Erelis', 'Eagle'), role: t('Žvalgas', 'Scout'),
    desc: t('Mato visą lauką ir smogia iš viršaus.', 'Sees the whole field and strikes from above.'),
    move: t('Laikyk šuolį: plasnoja aukštyn, paskui sklando. Ore greitesnis.', 'Hold jump: flaps up, then glides. Faster in the air.'),
    weak: t('Ore gauna 20 % daugiau žalos, o šaltis sparnus kausto.', 'Takes 20% more damage while airborne; cold bites his wings.'),
    hp: 100, speed: 5.5, accel: 34, r: 0.45, h: 1.1, eye: 1.4, jump: 6.4, glide: true, air: 1.2,
    resist: { cold: 1.2 },
    atk: { kind: 'ray', dmg: 13, rate: 0.23, range: 45, pellets: 1, spread: 0.018, falloff: 16, type: 'quill', head: 1.5, name: t('Plunksnų ašmenys', 'Feather blades') },
    ab: [
      { id: 'gust', name: t('Vėjo gūsis', 'Gust'), desc: t('Sparnų mostas nubloškia priešus ir nupučia sviedinius.', 'A wingbeat throws enemies back and blows away projectiles.'), cd: 12, charges: 1, price: 200, cast: 0.25, v: { range: 10, arc: 0.75, push: 11, dmg: 12 } },
      { id: 'dive', name: t('Nėrimas', 'Dive'), desc: t('Neria, kur žiūri; pirmas paliestas gauna stiprų smūgį.', 'Dive where you look; the first enemy touched takes a heavy hit.'), cd: 10, charges: 1, price: 0, v: { speed: 21, time: 0.5, up: 0, dmg: 38, slow: 0.3 } },
      { id: 'keen', name: t('Akylumas', 'Keen eye'), desc: t('Banga 30 m: visi priešai 2,5 s matomi komandai.', 'A 30 m pulse: every enemy is revealed to the team for 2.5 s.'), cd: 20, charges: 1, price: 300, v: { r: 30, dur: 2.5 } },
      { id: 'storm', name: t('Audros sparnai', 'Storm wings'), desc: t('8 s skraido laisvai, plunksnos sproginėja.', '8 s of free flight with exploding feathers.'), cd: 0, charges: 0, price: 7, v: { dur: 8, r: 2.2, dmg: 9 } },
    ],
    hit: [{ f: 0.35, y: 1, r: 0.24, head: true }, { f: 0, y: 0.65, r: 0.42 }],
    ai: { near: 10, far: 22, aggr: 0.45 }, color: 0x6b4a2f,
  },
  porcupine: {
    id: 'porcupine', name: 'Adatis', kind: t('Dygliuotis', 'Porcupine'), role: t('Tvirtovė', 'Anchor'),
    desc: t('Laiko kampą ir baudžia kiekvieną, kas priartėja.', 'Holds an angle and punishes anyone who comes close.'),
    move: t('Trepsi lėtokai, bet susisukęs į kamuolį rieda greitai.', 'Waddles slowly but rolls fast when curled up.'),
    weak: t('Silpnas toli. Smūgiai buku (raganosis, uodega) žaloja 20 % labiau.', 'Weak at range. Takes 20% more blunt damage.'),
    hp: 135, speed: 5.2, accel: 32, r: 0.55, h: 1, eye: 1.3, jump: 5.4, reflect: 6,
    resist: { blunt: 1.2, claw: 0.9 },
    atk: { kind: 'ray', dmg: 8, rate: 0.75, range: 22, pellets: 7, spread: 0.055, falloff: 9, type: 'quill', head: 1.3, name: t('Dyglių pliūpsnis', 'Quill burst') },
    ab: [
      { id: 'trap', name: t('Dyglių spąstai', 'Quill trap'), desc: t('Paslepia spąstus: užlipęs priešas sužalotas, sulėtintas ir matomas.', 'Hides a trap: whoever steps on it is hurt, slowed and revealed.'), cd: 14, charges: 2, price: 200, cast: 0.25, v: { r: 1.6, dmg: 38, slow: 0.45, dur: 2.5, life: 90 } },
      { id: 'roll', name: t('Kamuolys', 'Roll'), desc: t('1,6 s rieda greitai, gauna perpus mažiau žalos ir bado paliestus.', 'Roll fast for 1.6 s, take half damage and prick anyone touched.'), cd: 11, charges: 1, price: 0, v: { speed: 10.5, time: 1.6, red: 0.5, dmg: 24 } },
      { id: 'snipe', name: t('Taiklus dyglys', 'Long quill'), desc: t('Vienas ilgas dyglys toli ir tiksliai.', 'One long quill, far and precise.'), cd: 10, charges: 2, price: 200, cast: 0.45, v: { range: 70, dmg: 52 } },
      { id: 'needles', name: t('Adatų audra', 'Needle storm'), desc: t('3 s šaudo dygliais į visas puses.', 'Fires quills in all directions for 3 s.'), cd: 0, charges: 0, price: 7, v: { dur: 3, r: 9, dps: 48 } },
    ],
    hit: [{ f: 0.55, y: 0.5, r: 0.26, head: true }, { f: -0.05, y: 0.55, r: 0.55 }],
    ai: { near: 3, far: 9, aggr: 0.5 }, color: 0x4a3d35,
  },
  rhino: {
    id: 'rhino', name: 'Dundis', kind: t('Raganosis', 'Rhino'), role: t('Taranas', 'Bruiser'),
    desc: t('Kuo ilgiau bėga, tuo sunkiau sustabdyti.', 'The longer he runs, the harder he is to stop.'),
    move: t('Įsibėgėja tiesiai, posūkiuose praranda greitį.', 'Builds momentum in a straight line, loses it in turns.'),
    weak: t('Iš nugaros gauna 30 % daugiau žalos, iš priekio – 15 % mažiau.', 'Takes 30% more damage from behind, 15% less from the front.'),
    hp: 200, speed: 4.9, accel: 20, r: 0.85, h: 1.6, eye: 1.8, jump: 4.8, momentum: 1.65, breaker: 5, back: 1.3, front: 0.85,
    resist: { claw: 0.95 },
    atk: { kind: 'melee', dmg: 40, rate: 0.75, range: 2.9, arc: 0.55, type: 'blunt', head: 1, name: t('Rago dūris', 'Horn jab') },
    ab: [
      { id: 'stomp', name: t('Trypimas', 'Stomp'), desc: t('Drebina žemę 5,5 m aplink: žaloja ir lėtina.', 'Shakes the ground 5.5 m around: damages and slows.'), cd: 12, charges: 1, price: 250, cast: 0.35, v: { r: 5.5, dmg: 28, slow: 0.4, dur: 2 } },
      { id: 'charge', name: t('Įsiutęs bėgis', 'Charge'), desc: t('Ilgas bėgis tiesiai: laužo sienas, trenkia visiems kelyje.', 'A long straight charge: breaks walls and hits everyone in the way.'), cd: 13, charges: 1, price: 0, v: { speed: 14.5, time: 0.9, up: 0, dmg: 40, push: 9, stun: 0.35 } },
      { id: 'hide', name: t('Storaodis', 'Thick hide'), desc: t('Sau ir artimiems draugams duoda 35 laikinų šarvų 6 s.', 'Gives you and nearby allies 35 temporary armour for 6 s.'), cd: 18, charges: 1, price: 300, v: { r: 8, amt: 35, dur: 6 } },
      { id: 'stampede', name: t('Banda', 'Stampede'), desc: t('Priekyje pralekia dulkių banda: trenkia ir nubloškia.', 'A herd of dust thunders ahead: hits and throws enemies.'), cd: 0, charges: 0, price: 8, cast: 0.5, v: { speed: 18, range: 30, r: 3, dmg: 65, push: 9, stun: 0.6 } },
    ],
    hit: [{ f: 1.1, y: 1.05, r: 0.42, head: true }, { f: 0.35, y: 1, r: 0.72 }, { f: -0.55, y: 1, r: 0.74 }],
    ai: { near: 0, far: 2.3, aggr: 0.8 }, color: 0x7d7f86,
  },
  chameleon: {
    id: 'chameleon', name: 'Mirga', kind: t('Chameleonas', 'Chameleon'), role: t('Apgavikas', 'Trickster'),
    desc: t('Stovi vietoje – jo nėra. Paskui liežuvis.', 'Stands still and is not there. Then comes the tongue.'),
    move: t('Lipa bet kuria siena. Sustojęs po 1,2 s susilieja su aplinka.', 'Climbs any wall. Blends in after standing still for 1.2 s.'),
    weak: t('Trapus. Garsas (riaumojimas, drebėjimas) nuplėšia slaptumą ir žaloja 20 % labiau.', 'Fragile. Sonic effects strip the camouflage and hurt 20% more.'),
    hp: 105, speed: 5.6, accel: 34, r: 0.45, h: 0.95, eye: 1.25, jump: 5.8, climb: 4.2,
    resist: { sonic: 1.2 },
    atk: { kind: 'ray', dmg: 27, rate: 0.55, range: 10, pellets: 1, spread: 0, falloff: 10, type: 'blunt', head: 1.3, name: t('Liežuvio pliaukštelėjimas', 'Tongue lash') },
    ab: [
      { id: 'burst', name: t('Spalvų sprogimas', 'Colour burst'), desc: t('Mesta dažų pūslė sprogsta ir apakina.', 'A thrown paint bubble bursts and blinds.'), cd: 15, charges: 2, price: 250, cast: 0.25, v: { speed: 20, r: 6, dur: 1.6 } },
      { id: 'hook', name: t('Liežuvio kablys', 'Tongue hook'), desc: t('Pagauna priešą iki 16 m ir pritraukia.', 'Grabs an enemy up to 16 m away and pulls them in.'), cd: 12, charges: 1, price: 0, cast: 0.3, v: { range: 16, dmg: 18, pull: 15 } },
      { id: 'veil', name: t('Nematomumas', 'Veil'), desc: t('4 s nematomas net judėdamas. Ataka nutraukia.', 'Invisible for 4 s even while moving. Attacking breaks it.'), cd: 18, charges: 1, price: 300, v: { dur: 4, haste: 0.15 } },
      { id: 'rainbow', name: t('Vaivorykštė', 'Rainbow'), desc: t('Visa komanda 5 s nematoma, o priešai 1 s apakę.', 'The whole team is invisible for 5 s and enemies in view are blinded for 1 s.'), cd: 0, charges: 0, price: 8, v: { dur: 5, r: 25, blind: 1 } },
    ],
    hit: [{ f: 0.5, y: 0.65, r: 0.24, head: true }, { f: 0, y: 0.5, r: 0.36 }],
    ai: { near: 5, far: 9, aggr: 0.5 }, color: 0x3fae7a,
  },
  frog: {
    id: 'frog', name: 'Kūdra', kind: t('Varlė', 'Frog'), role: t('Gydytoja', 'Healer'),
    desc: t('Gydo savus, klampina svetimus ir niekada nestovi vietoje.', 'Heals friends, bogs down foes and never stands still.'),
    move: t('Šokinėja aukštai, ore gali atsispirti dar kartą. Vandenyje greita.', 'Jumps high and can jump again in mid-air. Fast in water.'),
    weak: t('Viena silpna. Nagai ir kandžiai žaloja 15 % labiau.', 'Weak alone. Takes 15% more claw damage.'),
    hp: 105, speed: 5.6, accel: 38, r: 0.45, h: 0.8, eye: 1.25, jump: 8.2, hop: true, swim: true,
    resist: { claw: 1.15, venom: 0.7 },
    atk: { kind: 'proj', dmg: 19, rate: 0.38, range: 32, speed: 30, grav: 7, radius: 0.24, slow: 0.12, type: 'blunt', head: 1.3, name: t('Lipnus burbulas', 'Sticky bubble') },
    ab: [
      { id: 'fog', name: t('Pelkės rūkas', 'Marsh fog'), desc: t('Mestas rūko kamuolys 9 s užstoja vaizdą.', 'A thrown ball of fog blocks vision for 9 s.'), cd: 16, charges: 2, price: 200, cast: 0.25, v: { speed: 19, r: 3.6, dur: 9 } },
      { id: 'pond', name: t('Gydanti kūdra', 'Healing pond'), desc: t('Aplink ją 4 s atsiranda kūdra, gydanti draugus.', 'A pond around her heals allies for 4 s.'), cd: 16, charges: 1, price: 0, v: { r: 4.5, dur: 4, hps: 16 } },
      { id: 'mud', name: t('Klampynė', 'Mire'), desc: t('Mestas purvas 5 s prilipdo priešus prie žemės.', 'Thrown mud bogs enemies down for 5 s.'), cd: 14, charges: 1, price: 200, cast: 0.25, v: { speed: 18, r: 3.2, dur: 5, slow: 0.45 } },
      { id: 'chorus', name: t('Didysis kvarksmas', 'Great chorus'), desc: t('Visa komanda pagyja 90 ir 4 s bėga greičiau.', 'The whole team heals 90 and runs faster for 4 s.'), cd: 0, charges: 0, price: 7, v: { heal: 90, haste: 0.2, dur: 4 } },
    ],
    hit: [{ f: 0.25, y: 0.62, r: 0.26, head: true }, { f: -0.05, y: 0.4, r: 0.38 }],
    ai: { near: 8, far: 17, aggr: 0.35 }, color: 0x4fae4a,
  },
  mole: {
    id: 'mole', name: 'Rausis', kind: t('Kurmis', 'Mole'), role: t('Kasėjas', 'Digger'),
    desc: t('Ateina iš ten, kur sienos nesaugo.', 'Comes from where walls offer no protection.'),
    move: t('Paviršiuje lėtas, bet išsirausia po sienomis. Telpa į žemas angas.', 'Slow above ground, but burrows under walls. Fits low gaps.'),
    weak: t('Prastai mato. Garsas žaloja 25 % labiau.', 'Poor sight. Takes 25% more sonic damage.'),
    hp: 135, speed: 5.5, accel: 34, r: 0.45, h: 0.75, eye: 1.2, jump: 5,
    resist: { sonic: 1.25, blunt: 0.9 },
    atk: { kind: 'melee', dmg: 23, rate: 0.34, range: 2.5, arc: 0.65, type: 'claw', head: 1, name: t('Kastuvai', 'Digging claws') },
    ab: [
      { id: 'mound', name: t('Kurmiarausis', 'Molehill'), desc: t('Paslėptas kauburys išsprogsta po priešu ir išmeta jį aukštyn.', 'A hidden mound erupts under an enemy and throws them up.'), cd: 14, charges: 2, price: 200, cast: 0.25, v: { r: 1.8, dmg: 34, up: 8, life: 90 } },
      { id: 'burrow', name: t('Rausimasis', 'Burrow'), desc: t('2,2 s neria po žeme: nepažeidžiamas, pralenda po sienomis. Išnirdamas trenkia.', 'Dive underground for 2.2 s: untouchable, passes under walls, hits on emerging.'), cd: 13, charges: 1, price: 0, v: { speed: 8.6, time: 2.2, r: 2.6, dmg: 28 } },
      { id: 'sense', name: t('Virpesių pojūtis', 'Tremor sense'), desc: t('5 s jaučia visus judančius priešus 24 m spinduliu.', 'Senses every moving enemy within 24 m for 5 s.'), cd: 18, charges: 1, price: 250, v: { r: 24, dur: 5 } },
      { id: 'quake', name: t('Žemės griūtis', 'Cave-in'), desc: t('Žemė prasiveria linija iki 22 m: žaloja ir apsvaigina.', 'The ground opens in a 22 m line: damages and stuns.'), cd: 0, charges: 0, price: 7, cast: 0.5, v: { range: 22, w: 3, dmg: 55, stun: 1.1 } },
    ],
    hit: [{ f: 0.45, y: 0.42, r: 0.26, head: true }, { f: -0.05, y: 0.42, r: 0.42 }],
    ai: { near: 0, far: 2, aggr: 0.7 }, color: 0x3b3340,
  },
};
export const ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[];

/** Bendra parduotuvė: kailis (šarvai), iltys (žala), letenos (greitis). */
export const SHOP = {
  armor: [
    { id: 'a1', name: t('Storesnis kailis', 'Thicker coat'), desc: t('+25 šarvų', '+25 armour'), price: 400, v: 25 },
    { id: 'a2', name: t('Žieminis kailis', 'Winter coat'), desc: t('+50 šarvų', '+50 armour'), price: 1000, v: 50 },
  ],
  fangs: [
    { id: 'f1', name: t('Paaštrintos iltys', 'Sharpened fangs'), desc: t('+10 % žalos', '+10% damage'), price: 1100, v: 0.10 },
    { id: 'f2', name: t('Gintarinės iltys', 'Amber fangs'), desc: t('+20 % žalos', '+20% damage'), price: 2600, v: 0.20 },
  ],
  paws: [
    { id: 'p1', name: t('Lengvos letenos', 'Light paws'), desc: t('+6 % greičio', '+6% speed'), price: 700, v: 0.06 },
  ],
};
export const ECON = { start: 900, win: 3000, loss: 1900, streak: 400, maxLoss: 3100, kill: 200, plant: 300, cap: 9000 };
