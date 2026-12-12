// BURNWARD cards — data-driven, every card has a real fx the engine
// executes (upFx = upgraded form). 18 signature + 60 house cards
// (12 archetypes x 5 houses) = 78 cards, 156 forms. None display-only.
// Row: id, name, cost, type, rarity, big, tag, text, up, fx, upFx
const SIG = [
 ['strike','Strike',1,'attack','common','6','ATTACK','Deal 6 damage.','Deal 9 damage.',{dmg:6,target:1},{dmg:9,target:1}],
 ['heavy','Heavy Blow',2,'attack','common','12','ATTACK','Deal 12 damage.','Deal 16 damage.',{dmg:12,target:1},{dmg:16,target:1}],
 ['twin','Twin Cut',1,'attack','common','3x2','ATTACK','Deal 3 damage twice.','Deal 4 damage twice.',{dmg:3,hits:2,target:1},{dmg:4,hits:2,target:1}],
 ['sweep','Sweep',2,'attack','uncommon','5','ALL FOES','Deal 5 damage to ALL foes.','Deal 7 damage to ALL foes.',{dmg:5,all:1},{dmg:7,all:1}],
 ['ward','Ward',1,'ward','common','6','WARD','Gain 6 Ward.','Gain 9 Ward.',{ward:6},{ward:9}],
 ['bastion','Bastion',2,'ward','uncommon','12','WARD','Gain 12 Ward.','Gain 16 Ward.',{ward:12},{ward:16}],
 ['draw2','Draw',1,'skill','common','D2','DRAW','Draw 2 cards.','Draw 3 cards.',{draw:2},{draw:3}],
 ['energize','Energize',0,'skill','uncommon','+1','ENERGY','Gain 1 energy. Exhaust.','Gain 2 energy. Exhaust.',{energy:1,exhaust:1},{energy:2,exhaust:1}],
 ['kindle','Kindle',0,'kindle','uncommon','8','KINDLE: BURN 2','Burn 2 from deck. Deal 8 damage.','Burn 1. Deal 10 damage.',{burnDeck:2,dmg:8,target:1},{burnDeck:1,dmg:10,target:1}],
 ['rekindle','Rekindle',1,'rekindle','uncommon','R3','ASH -> DECK','Shuffle 3 Ash into deck. Draw 1.','Shuffle 4 Ash. Draw 2.',{rekindle:3,draw:1},{rekindle:4,draw:2}],
 ['exhaust','Cinder',1,'attack','rare','9','EXHAUST HAND','Exhaust a card in hand. Deal 9.','Exhaust. Deal 12 damage.',{exhaustHand:1,dmg:9,target:1},{exhaustHand:1,dmg:12,target:1}],
 ['expose','Expose',1,'skill','uncommon','E2','EXPOSED','Apply Exposed 2 to a foe.','Apply Exposed 3.',{exposed:2,target:1},{exposed:3,target:1}],
 ['weaken','Weaken',1,'skill','uncommon','W2','WEAK','Apply Weak 2 to a foe.','Apply Weak 3.',{weak:2,target:1},{weak:3,target:1}],
 ['ignite','Ignite',1,'attack','uncommon','4','BURNING 3','Deal 4 damage. Apply Burning 3.','Deal 6. Burning 4.',{dmg:4,burning:3,target:1},{dmg:6,burning:4,target:1}],
 ['ember','Ember',0,'skill','rare','+1','KINDLE: BURN 1','Gain 1 energy. Burn 1 from deck.','Gain 1 energy. Burn 0.',{energy:1,burnDeck:1,exhaust:1},{energy:1,exhaust:1}],
 ['ashstorm','Ash Storm',2,'attack','rare','4','ALL + BURN 1','Deal 4 to ALL. Burn 1 from deck.','Deal 6 to ALL. Burn 0.',{dmg:4,all:1,burnDeck:1},{dmg:6,all:1}],
 ['salvage','Salvage',2,'rekindle','rare','R*','ALL ASH -> DECK','Shuffle ALL Ash into deck.','Shuffle all Ash. Draw 2.',{rekindle:99},{rekindle:99,draw:2}],
 ['ashwisp','Ash Wisp',0,'curse','curse','!','CURSE','Unplayable. Kindle fodder.','Unplayable.',{},{}],
];
export const CARDS = {};
for (const [id,name,cost,type,rarity,big,tag,text,up,fx,upFx] of SIG)
  CARDS[id] = { id, name, cost, type, rarity, big, tag, text, up, fx, upFx };

// Five cathedral houses bend 12 archetypes: own names/numbers/rarity,
// all real reward-pool cards. Archetype fx/text are functions of bump.
const HOUSES = [
  { key:'ember', name:'Ember', rarity:'common', bump:0 },
  { key:'cinder', name:'Cinder', rarity:'common', bump:1 },
  { key:'ashen', name:'Ashen', rarity:'uncommon', bump:1 },
  { key:'pyre', name:'Pyre', rarity:'uncommon', bump:2 },
  { key:'saint', name:'Saint', rarity:'rare', bump:3 },
];
const ARCH = [
 ['brand','Brand',1,'attack','BURNING',b=>({dmg:5+b,burning:2,target:1}),b=>({dmg:7+b,burning:3,target:1}),b=>`Deal ${5+b} damage. Apply Burning 2.`,b=>`Deal ${7+b}. Burning 3.`],
 ['aegis','Aegis',1,'ward','WARD + DRAW',b=>({ward:5+b,draw:1}),b=>({ward:8+b,draw:1}),b=>`Gain ${5+b} Ward. Draw 1.`,b=>`Gain ${8+b} Ward. Draw 1.`],
 ['offering','Offering',0,'kindle','KINDLE: BURN 1',b=>({burnDeck:1,dmg:7+b,target:1}),b=>({burnDeck:1,dmg:11+b,target:1}),b=>`Burn 1 from deck. Deal ${7+b}.`,b=>`Burn 1. Deal ${11+b}.`],
 ['wave','Wave',2,'attack','ALL + WEAK',b=>({dmg:4+b,all:1,weak:1}),b=>({dmg:6+b,all:1,weak:2}),b=>`Deal ${4+b} to ALL. Weak 1 to ALL.`,b=>`Deal ${6+b} to ALL. Weak 2.`],
 ['insight','Insight',1,'skill','DRAW',()=>({draw:2}),()=>({draw:2,energy:1}),()=>`Draw 2 cards.`,()=>`Draw 2. Gain 1 energy.`],
 ['return','Return',1,'rekindle','ASH -> DECK + WARD',b=>({rekindle:2,ward:4+b}),b=>({rekindle:3,ward:7+b}),b=>`Shuffle 2 Ash into deck. Gain ${4+b} Ward.`,b=>`Shuffle 3 Ash. Gain ${7+b} Ward.`],
 ['flurry','Flurry',1,'attack','3 HITS',b=>({dmg:2+Math.floor(b/2),hits:3,target:1}),b=>({dmg:3+Math.floor(b/2),hits:3,target:1}),b=>`Deal ${2+Math.floor(b/2)} damage 3 times.`,b=>`Deal ${3+Math.floor(b/2)} damage 3 times.`],
 ['mark','Mark',1,'skill','EXPOSED + DMG',b=>({exposed:2,dmg:3+b,target:1}),b=>({exposed:3,dmg:5+b,target:1}),b=>`Exposed 2. Deal ${3+b} damage.`,b=>`Exposed 3. Deal ${5+b}.`],
 ['veil','Veil',1,'ward','WEAK + WARD',b=>({weak:2,ward:4+b,target:1}),b=>({weak:3,ward:7+b,target:1}),b=>`Weak 2 to a foe. Gain ${4+b} Ward.`,b=>`Weak 3. Gain ${7+b} Ward.`],
 ['might','Might',1,'skill','STRENGTH',b=>({strength:1,ward:2+b}),b=>({strength:2,ward:3+b}),b=>`Gain 1 Strength. Gain ${2+b} Ward.`,b=>`Gain 2 Strength. Gain ${3+b} Ward.`],
 ['sacrifice','Sacrifice',2,'kindle','KINDLE: BURN 3',b=>({burnDeck:3,dmg:16+b*2,target:1}),b=>({burnDeck:2,dmg:20+b*2,target:1}),b=>`Burn 3 from deck. Deal ${16+b*2}.`,b=>`Burn 2. Deal ${20+b*2}.`],
 ['phoenix','Phoenix',2,'rekindle','ASH -> DECK + DRAW',()=>({rekindle:5,draw:1}),()=>({rekindle:8,draw:2}),()=>`Shuffle 5 Ash into deck. Draw 1.`,()=>`Shuffle 8 Ash. Draw 2.`],
];
for (const h of HOUSES) for (const [key,noun,cost,type,tag,fx,upFx,text,up] of ARCH) {
  const id = `${h.key}_${key}`, f = fx(h.bump);
  CARDS[id] = { id, name:`${h.name} ${noun}`, cost, type, rarity:h.rarity, tag,
    big: f.dmg ? String(f.dmg)+(f.hits?'x'+f.hits:'') : f.ward ? String(f.ward)
      : f.rekindle ? 'R'+Math.min(f.rekindle,9) : f.draw ? 'D'+f.draw : '+',
    text:text(h.bump), up:up(h.bump), fx:f, upFx:upFx(h.bump) };
}

export const CARD_LIST = Object.values(CARDS);
export const CARD_COUNT = CARD_LIST.length; // 78
export const CARD_FORMS = CARD_COUNT * 2;   // 156
export function cardName(c){ return CARDS[c.id].name + (c.upgraded?'+':''); }
export function cardCost(c){ return CARDS[c.id].cost; }
export function cardFx(c){ const d=CARDS[c.id]; return c.upgraded?d.upFx:d.fx; }
export function needsTarget(c){ return !!cardFx(c).target; }
export function isPlayable(c){ return c.id !== 'ashwisp'; }
export function rewardPool(){
  const pool=[];
  for (const c of CARD_LIST){ if(c.rarity==='curse') continue;
    const w = c.rarity==='common'?3:c.rarity==='uncommon'?2:1;
    for(let i=0;i<w;i++) pool.push(c.id); }
  return pool;
}
export function rarityColor(r){
  return r==='common'?'#d6d3d1':r==='uncommon'?'#4ade80':r==='rare'?'#fbbf24':r==='curse'?'#ef4444':'#fff';
}
export function typeColors(type){
  switch(type){
    case 'attack': return {top:'#ea580c',bottom:'#7c2d12',ink:'#fff7ed'};
    case 'ward': return {top:'#2563eb',bottom:'#172554',ink:'#eff6ff'};
    case 'kindle': return {top:'#dc2626',bottom:'#450a0a',ink:'#fef2f2'};
    case 'rekindle': return {top:'#16a34a',bottom:'#052e16',ink:'#f0fdf4'};
    case 'curse': return {top:'#52525b',bottom:'#09090b',ink:'#e4e4e7'};
    default: return {top:'#9333ea',bottom:'#3b0764',ink:'#faf5ff'};
  }
}
