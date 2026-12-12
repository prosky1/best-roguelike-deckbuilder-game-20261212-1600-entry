// 24 relics, every one wired into combat/run hooks (see combat.js
// relicValue + input.js treasure/event). hook keys:
//  startWard  Ward at combat start      maxEnergy  +energy every turn
//  firstDraw  extra cards turn 1        strength   +Strength in combat
//  kindleRefund energy back on Kindle   ashOnElite Ash restored on elite kill
//  goldBonus  extra gold per reward     mercyAsh   Ash restored after a win
//  wardPerTurn Ward each turn           drawOnBurn draw when deck burns
export const RELICS = {
  ward_charm:    { name:'Wardstone',    hook:'startWard',   value:4,  desc:'Start combat with 4 Ward.' },
  ember_core:    { name:'Ember Idol',   hook:'maxEnergy',   value:1,  desc:'+1 energy every turn.' },
  kindle_refund: { name:'Kindle Loop',  hook:'kindleRefund',value:1,  desc:'Kindle refunds 1 energy.' },
  ash_return:    { name:'Ash Return',   hook:'ashOnElite',  value:3,  desc:'Elite kills restore 3 Ash.' },
  draw_boost:    { name:'First Bell',   hook:'firstDraw',   value:1,  desc:'Draw 1 extra card on turn 1.' },
  strength_ring: { name:'Iron Ring',    hook:'strength',    value:1,  desc:'+1 Strength in combat.' },
  gold_chalice:  { name:'Gold Chalice', hook:'goldBonus',   value:10, desc:'+10 gold after every fight.' },
  mercy_candle:  { name:'Mercy Candle', hook:'mercyAsh',    value:2,  desc:'Restore 2 Ash after every win.' },
  aegis_bell:    { name:'Aegis Bell',   hook:'wardPerTurn', value:2,  desc:'Gain 2 Ward every turn.' },
  ash_reader:    { name:'Ash Reader',   hook:'drawOnBurn',  value:1,  desc:'Draw 1 when your deck burns (once/turn).' },
  deep_ward:     { name:'Deep Ward',    hook:'startWard',   value:7,  desc:'Start combat with 7 Ward.' },
  twin_core:     { name:'Twin Core',    hook:'firstDraw',   value:2,  desc:'Draw 2 extra cards on turn 1.' },
  war_brand:     { name:'War Brand',    hook:'strength',    value:2,  desc:'+2 Strength in combat.' },
  saint_bell:    { name:'Saint Bell',   hook:'wardPerTurn', value:3,  desc:'Gain 3 Ward every turn.' },
  phoenix_down:  { name:'Phoenix Down', hook:'mercyAsh',    value:4,  desc:'Restore 4 Ash after every win.' },
  miser_key:     { name:'Miser Key',    hook:'goldBonus',   value:18, desc:'+18 gold after every fight.' },
  pyre_lens:     { name:'Pyre Lens',    hook:'kindleRefund',value:1,  desc:'Kindle refunds 1 energy.' },
  grave_lantern: { name:'Grave Lantern',hook:'ashOnElite',  value:5,  desc:'Elite kills restore 5 Ash.' },
  second_wind:   { name:'Second Wind',  hook:'maxEnergy',   value:1,  desc:'+1 energy every turn.' },
  cold_mirror:   { name:'Cold Mirror',  hook:'startWard',   value:5,  desc:'Start combat with 5 Ward.' },
  ash_ledger:    { name:'Ash Ledger',   hook:'drawOnBurn',  value:1,  desc:'Draw 1 when your deck burns (once/turn).' },
  keeper_oath:   { name:'Keeper Oath',  hook:'strength',    value:1,  desc:'+1 Strength in combat.' },
  bell_of_rest:  { name:'Bell of Rest', hook:'wardPerTurn', value:2,  desc:'Gain 2 Ward every turn.' },
  ember_heart:   { name:'Ember Heart',  hook:'mercyAsh',    value:3,  desc:'Restore 3 Ash after every win.' },
};
export const RELIC_COUNT = Object.keys(RELICS).length; // 24
export function relicName(id){ return RELICS[id] ? RELICS[id].name : id; }
export function relicDesc(id){ return RELICS[id] ? RELICS[id].desc : ''; }
// Sum of a hook across owned relics (maxEnergy capped by caller).
export function relicValue(owned, hook){
  let total = 0;
  for (const id of owned) if (RELICS[id] && RELICS[id].hook === hook) total += RELICS[id].value;
  return total;
}
export function unownedRelics(owned){
  return Object.keys(RELICS).filter(id => !owned.includes(id));
}
