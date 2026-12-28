import type { AnimalId } from '../../../shared/animals.ts';
import { getLang } from '../i18n.ts';
/** Trys gebėjimai vienu sakiniu; {0} {1} {2} – klavišai. Rodoma pasiruošimo metu pirmus tris mačus. */
const T: Record<AnimalId, [string, string]> = {
  lion: ['{0} riaumok ir sulėtink priešus, {1} šok ant jų, o {2} pasislėpk už karčių.', '{0} roar to slow enemies, {1} leap on them, and {2} guard with your mane.'],
  cobra: ['{0} išspjauk nuodų balą, {1} durk iš arti, o {2} apakink į tave žiūrinčius.', '{0} spit a venom pool, {1} lunge up close, and {2} blind those looking at you.'],
  anaconda: ['{0} nublokšk uodega, {1} apsivyk vieną priešą, o {2} nusimesk odą ir pagyk.', '{0} knock back with your tail, {1} coil around one enemy, and {2} shed your skin to heal.'],
  bear: ['{0} pastatyk ledo sieną, {1} išlaužk sieną ar priešą, o {2} sušaldyk kvapu.', '{0} raise an ice wall, {1} smash through walls and foes, and {2} freeze with your breath.'],
  eagle: ['{0} nupūsk priešus, {1} nerk ant taikinio, o {2} parodyk priešus komandai.', '{0} blow enemies away, {1} dive on a target, and {2} reveal enemies to your team.'],
  porcupine: ['{0} paslėpk spąstus, {1} riedėk per priešus, o {2} šauk tolimą dyglį.', '{0} hide a trap, {1} roll through enemies, and {2} fire a long quill.'],
  rhino: ['{0} trypk ir sulėtink aplinkinius, {1} lėk kiaurai medines sienas, o {2} duok šarvų sau ir draugams.', '{0} stomp to slow those near, {1} charge through wooden walls, and {2} give armour to yourself and friends.'],
  chameleon: ['{0} apakink dažais, {1} prisitrauk priešą liežuviu, o {2} tapk nematomas.', '{0} blind with paint, {1} pull an enemy with your tongue, and {2} turn invisible.'],
  frog: ['{0} užstok vaizdą rūku, {1} gydyk draugus kūdroje, o {2} prilipdyk priešus purvu.', '{0} block sight with fog, {1} heal friends in a pond, and {2} stick enemies in mud.'],
  mole: ['{0} paslėpk kauburį, {1} nerk po žeme ir sienomis, o {2} pajusk judančius priešus.', '{0} hide a molehill, {1} dig under ground and walls, and {2} sense moving enemies.'],
};
export const trumpai = (a: AnimalId) => T[a][getLang() === 'en' ? 1 : 0];
