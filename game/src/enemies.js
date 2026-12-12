export const ENEMY_TYPES = {
  ashling: { name:'Ashling', hp:18, kind:'normal' },
  emberimp: { name:'Ember Imp', hp:22, kind:'normal' },
  warder: { name:'Warder', hp:24, kind:'normal' },
  thief: { name:'Cinder Thief', hp:20, kind:'normal' },
  curser: { name:'Ash Witch', hp:16, kind:'normal' },
  brute: { name:'Ash Brute', hp:28, kind:'normal' },
  elite_brute: { name:'Ash Brute (Elite)', hp:42, kind:'elite' },
  elite_knight: { name:'Hearth Knight (Elite)', hp:48, kind:'elite' },
  boss: { name:'The Cold Hearth', hp:90, kind:'boss' },
};

export function makeEnemy(type, rng) {
  const t = ENEMY_TYPES[type];
  const e = { type, name:t.name, kind:t.kind, hp:t.hp, maxHp:t.hp, block:0, statuses:{burning:0,weak:0,exposed:0}, intent:null };
  rollIntent(e, rng);
  return e;
}

export function rollIntent(e, rng) {
  const r = rng ? rng.next() : Math.random();
  if (e.type === 'ashling') {
    const opts = [{type:'attack',value:4,label:'ATTACK 4'},{type:'attack',value:5,label:'ATTACK 5'},{type:'ward',value:4,label:'WARD +4'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'emberimp') {
    const opts = [{type:'attack',value:4,label:'ATTACK 4'},{type:'curse',value:1,label:'CURSE: Ash Wisp'},{type:'burn',value:1,label:'BURN 1'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'warder') {
    const opts = [{type:'ward',value:6,label:'WARD +6'},{type:'attack',value:4,label:'ATTACK 4'},{type:'attack',value:5,label:'ATTACK 5'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'thief') {
    const opts = [{type:'attack',value:4,label:'ATTACK 4'},{type:'steal',value:1,label:'STEAL 1 ENERGY'},{type:'attack',value:6,label:'ATTACK 6'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'curser') {
    const opts = [{type:'curse',value:1,label:'CURSE: Ash Wisp'},{type:'attack',value:5,label:'ATTACK 5'},{type:'burn',value:1,label:'BURN 1'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'brute') {
    const opts = [{type:'attack',value:6,label:'ATTACK 6'},{type:'attack',value:5,label:'ATTACK 5'},{type:'ward',value:5,label:'WARD +5'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'elite_brute') {
    const opts = [{type:'attack',value:7,label:'ATTACK 7'},{type:'burn',value:1,label:'BURN 1'},{type:'attack',value:9,label:'ATTACK 9'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'elite_knight') {
    const opts = [{type:'ward',value:8,label:'WARD +8'},{type:'attack',value:6,label:'ATTACK 6'},{type:'expose',value:2,label:'EXPOSE 2'}];
    e.intent = opts[Math.floor(r*opts.length)];
  } else if (e.type === 'boss') {
    if (e.hp > e.maxHp*0.5) {
      const opts = [{type:'attack',value:9,label:'ATTACK 9'},{type:'ward',value:10,label:'WARD +10'},{type:'burn',value:1,label:'BURN 1'}];
      e.intent = opts[Math.floor(r*opts.length)];
    } else if (e.hp > e.maxHp*0.25) {
      const opts = [{type:'attack',value:12,label:'ATTACK 12'},{type:'burn',value:1,label:'BURN 1'},{type:'curse',value:1,label:'CURSE: Ash Wisp'}];
      e.intent = opts[Math.floor(r*opts.length)];
    } else {
      const opts = [{type:'attack',value:15,label:'ATTACK 15'},{type:'burn',value:2,label:'BURN 2'}];
      e.intent = opts[Math.floor(r*opts.length)];
    }
  }
  if (!e.intent) e.intent = {type:'attack',value:4,label:'ATTACK 4'};
}