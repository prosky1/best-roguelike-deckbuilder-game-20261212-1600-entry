// Foes: 6 base kinds x 4 epithet forms = 24, plus 3 elites and the
// 3-phase boss = 28 foe forms. Epithets change HP and intent weight,
// so a form is a real fight, not a name tag. Intents roll one ahead:
// e.intent acts this turn, e.nextIntent is shown as NEXT (winner
// pattern: the player can always plan two turns).
const BASE = {
  ashling:  { name:'Ashling',     hp:18, color:'#b45309', intents:[['attack',4],['attack',5],['ward',4]] },
  emberimp: { name:'Ember Imp',   hp:22, color:'#dc2626', intents:[['attack',4],['curse',1],['burn',1]] },
  warder:   { name:'Warder',      hp:24, color:'#2563eb', intents:[['ward',6],['attack',4],['attack',5]] },
  thief:    { name:'Cinder Thief',hp:20, color:'#a16207', intents:[['attack',4],['steal',1],['attack',6]] },
  curser:   { name:'Ash Witch',   hp:16, color:'#7c3aed', intents:[['curse',1],['attack',5],['burn',1]] },
  brute:    { name:'Ash Brute',   hp:28, color:'#991b1b', intents:[['attack',6],['attack',5],['ward',5]] },
};
const EPITHETS = [
  { key:'',       label:'',          hpMul:1,    bonus:0 },
  { key:'_pale',  label:'Pale ',     hpMul:0.85, bonus:1 },
  { key:'_iron',  label:'Iron ',     hpMul:1.3,  bonus:0 },
  { key:'_frenzied', label:'Frenzied ', hpMul:1.1, bonus:2 },
];
export const ENEMY_TYPES = {};
for (const [base, def] of Object.entries(BASE))
  for (const ep of EPITHETS)
    ENEMY_TYPES[base + ep.key] = {
      name: ep.label + def.name, base, kind:'normal', color:def.color,
      hp: Math.round(def.hp * ep.hpMul), bonus: ep.bonus, intents: def.intents,
    };
Object.assign(ENEMY_TYPES, {
  elite_brute:  { name:'Ash Brute (Elite)',    base:'brute',  kind:'elite', color:'#7f1d1d', hp:42, bonus:2, intents:[['attack',7],['burn',1],['attack',9]] },
  elite_knight: { name:'Hearth Knight (Elite)',base:'warder', kind:'elite', color:'#6d28d9', hp:48, bonus:1, intents:[['ward',8],['attack',6],['expose',2]] },
  elite_witch:  { name:'Widow of Ash (Elite)', base:'curser', kind:'elite', color:'#a21caf', hp:44, bonus:1, intents:[['curse',1],['burn',2],['attack',8]] },
  boss: { name:'The Cold Hearth', base:'boss', kind:'boss', color:'#60a5fa', hp:105, bonus:0, intents:[] },
});
export const FOE_COUNT = Object.keys(ENEMY_TYPES).length; // 28
export const NORMAL_FOES = Object.keys(ENEMY_TYPES).filter(k=>ENEMY_TYPES[k].kind==='normal');
export const ELITE_FOES = Object.keys(ENEMY_TYPES).filter(k=>ENEMY_TYPES[k].kind==='elite');

export function bossPhase(e){
  return e.hp > e.maxHp*0.5 ? 1 : e.hp > e.maxHp*0.25 ? 2 : 3;
}
function intentLabel(type, value){
  if (type==='attack') return 'ATTACK ' + value;
  if (type==='ward') return 'WARD +' + value;
  if (type==='burn') return 'BURN ' + value;
  if (type==='curse') return 'CURSE: Ash Wisp';
  if (type==='steal') return 'STEAL 1 ENERGY';
  if (type==='expose') return 'EXPOSE ' + value;
  return type.toUpperCase() + ' ' + value;
}
function rollOne(e, rng){
  const def = ENEMY_TYPES[e.type];
  let opts = def.intents;
  if (e.base === 'boss'){
    const p = bossPhase(e);
    opts = p===1 ? [['attack',9],['ward',10],['burn',1]]
         : p===2 ? [['attack',12],['burn',1],['curse',1]]
         : [['attack',15],['burn',2],['attack',12]];
  }
  const r = rng ? rng.next() : Math.random();
  const [type, raw] = opts[Math.floor(r*opts.length)];
  const value = (type==='attack'||type==='ward') ? raw + (def.bonus||0) : raw;
  return { type, value, label: intentLabel(type, value) };
}
// floorScale: +1 HP per floor past 4, capped, keeps late acts honest.
export function makeEnemy(type, rng, floor=1){
  const t = ENEMY_TYPES[type] || ENEMY_TYPES.ashling;
  const hp = t.hp + (t.kind==='normal' ? Math.max(0, Math.min(6, floor-4)) : 0);
  const e = { type, base:t.base, name:t.name, kind:t.kind, color:t.color,
    hp, maxHp:hp, block:0, statuses:{burning:0,weak:0,exposed:0},
    intent:null, nextIntent:null, renderX:0, renderY:0, dead:false };
  e.intent = rollOne(e, rng);
  e.nextIntent = rollOne(e, rng);
  return e;
}
// Advance: next becomes current, roll a fresh next. Called each turn.
export function rollIntent(e, rng){
  e.intent = e.nextIntent || rollOne(e, rng);
  e.nextIntent = rollOne(e, rng);
}
