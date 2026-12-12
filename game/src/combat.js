import { CARDS, cardCost, isPlayable } from './cards.js';
import { rollIntent } from './enemies.js';
import { Run } from './run-state.js';
import { SFX } from './audio.js';

export const Combat = {
  enemies: [],
  playerBlock: 0,
  energy: 3,
  maxEnergy: 3,
  hand: [],
  drawPile: [],
  discardPile: [],
  ashPile: [],
  selectedCard: -1,
  targeting: false,
  turn: 0,
  ended: false,
  result: null, // 'win'/'lose'
  damageNumbers: [],
  hitFlashes: [],
  cardAnims: [],
  screenShake: 0,
  playerStatuses: { burning:0, weak:0, exposed:0, strength:0 },
  pendingExhaust: false,
};

let rng = null;

export function startCombat(enemyTypes, r) {
  rng = r;
  Combat.enemies = enemyTypes.map((t,i) => { const e = makeEnemy(t, r); e.renderX = 360 + i*230; e.renderY = 250; return e; });
  Combat.playerBlock = relicBlockStart();
  Combat.energy = Combat.maxEnergy;
  Combat.hand = [];
  Combat.drawPile = shuffleCards(Run.deck.map(c=>({...c})));
  Combat.discardPile = [];
  Combat.ashPile = Run.ash.map(c=>({...c}));
  Combat.selectedCard = -1;
  Combat.targeting = false;
  Combat.turn = 0;
  Combat.ended = false;
  Combat.result = null;
  Combat.damageNumbers = [];
  Combat.hitFlashes = [];
  Combat.cardAnims = [];
  Combat.screenShake = 0;
  Combat.playerStatuses = { burning:0, weak:0, exposed:0, strength:0 };
  // relics energy first turn
  if (Run.relics.includes('ember_core')) Combat.maxEnergy = 4;
  else Combat.maxEnergy = 3;
  Combat.energy = Combat.maxEnergy;
  if (Run.relics.includes('ward_charm')) Combat.playerBlock += 4;
  startPlayerTurn(true);
}

function makeEnemyObj(type, r) {
  // import lazily
  const { makeEnemy } = window.__enemies || {};
  return null;
}

// We'll instead import makeEnemy
import { makeEnemy } from './enemies.js';

function shuffleCards(arr) {
  const a = arr.slice();
  for (let i = a.length-1;i>0;i--){ const j=Math.floor((rng?rng.next():Math.random())*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}

function relicBlockStart(){ return 0; }

function drawCards(n) {
  for (let i=0;i<n;i++){
    if (Combat.hand.length >= 8) break;
    if (Combat.drawPile.length === 0) {
      if (Combat.discardPile.length === 0) break;
      Combat.drawPile = shuffleCards(Combat.discardPile);
      Combat.discardPile = [];
    }
    if (Combat.drawPile.length === 0) break;
    Combat.hand.push(Combat.drawPile.pop());
  }
}

function startPlayerTurn(first) {
  Combat.turn++;
  Combat.energy = Combat.maxEnergy;
  // burning dot on player
  if (Combat.playerStatuses.burning > 0) {
    burnPlayer(Combat.playerStatuses.burning);
    Combat.playerStatuses.burning--;
  }
  Combat.playerBlock = 0; // reset ward (no retain)
  if (Run.relics.includes('ward_charm') && Combat.turn===1) Combat.playerBlock += 4;
  // draw to 5
  const need = 5 - Combat.hand.length;
  if (need > 0) drawCards(need);
  // enemy intents already rolled; roll if missing
  for (const e of Combat.enemies) if (!e.intent) rollIntent(e, rng);
}

export function endTurn() {
  if (Combat.ended) return;
  SFX.endturn();
  // discard hand
  for (const c of Combat.hand) Combat.discardPile.push(c);
  Combat.hand = [];
  Combat.selectedCard = -1;
  Combat.targeting = false;
  // enemy turn
  enemyTurn();
  if (Combat.ended) return;
  // roll intents for next turn
  for (const e of Combat.enemies) if (e.hp>0) rollIntent(e, rng);
  startPlayerTurn(false);
}

function enemyTurn() {
  for (const e of Combat.enemies) {
    if (e.hp <= 0) continue;
    const it = e.intent;
    if (!it) continue;
    if (it.type === 'attack') {
      let dmg = it.value;
      if (e.statuses.weak > 0) dmg = Math.max(1, Math.floor(dmg*0.75));
      if (Combat.playerStatuses.exposed > 0) dmg = Math.floor(dmg*1.5);
      // player strength? no
      damagePlayer(dmg, e);
    } else if (it.type === 'ward') {
      e.block += it.value;
      spawnNumber(e.x||0, e.y||0, '+'+it.value, '#60a5fa');
    } else if (it.type === 'curse') {
      Combat.discardPile.push({ id:'ashwisp', upgraded:false });
      Run.deck.push({ id:'ashwisp', upgraded:false });
    } else if (it.type === 'burn') {
      burnFromDeck(it.value, 'enemy');
    } else if (it.type === 'steal') {
      Combat.energy = Math.max(0, Combat.energy - it.value);
    } else if (it.type === 'expose') {
      Combat.playerStatuses.exposed += it.value;
    }
    // status ticks
    if (e.statuses.burning > 0) {
      e.hp -= e.statuses.burning;
      spawnNumber(e.x||0, e.y||0, e.statuses.burning, '#f97316');
      e.statuses.burning = Math.max(0, e.statuses.burning-1);
      if (e.hp <= 0) e.hp = 0;
    }
    if (e.statuses.weak > 0) e.statuses.weak--;
    if (e.statuses.exposed > 0) e.statuses.exposed--;
  }
  // remove dead
  for (const e of Combat.enemies) if (e.hp <= 0 && !e.dead) { e.dead = true; onEnemyDeath(e); }
  checkEnd();
}

function onEnemyDeath(e) {
  if (Run.relics.includes('ash_return') && e.kind === 'elite') {
    // restore 3 ash
    for (let i=0;i<3;i++){ if (Combat.ashPile.length){ const c=Combat.ashPile.pop(); Combat.drawPile.push(c); Run.ash = Combat.ashPile.map(x=>({...x})); } }
    Run.stats.ashRestored += 3;
  }
}

function damagePlayer(amount, src) {
  // apply player weak/exposed already; block
  let rem = amount;
  if (Combat.playerBlock > 0) {
    const absorbed = Math.min(Combat.playerBlock, rem);
    Combat.playerBlock -= absorbed;
    rem -= absorbed;
  }
  if (rem > 0) {
    burnFromDeck(rem, 'damage');
    Combat.screenShake = Math.min(20, Combat.screenShake + rem);
  }
  spawnNumber(120, 600, amount, '#ef4444');
  checkDeath();
}

function burnFromDeck(n, reason) {
  for (let i=0;i<n;i++){
    if (Combat.drawPile.length === 0) {
      if (Combat.discardPile.length === 0) { Combat.ended = true; Combat.result = 'lose'; return; }
      Combat.drawPile = shuffleCards(Combat.discardPile);
      Combat.discardPile = [];
    }
    if (Combat.drawPile.length === 0) { Combat.ended = true; Combat.result='lose'; return; }
    const c = Combat.drawPile.pop();
    Combat.ashPile.push(c);
    // remove from Run.deck
    const idx = Run.deck.findIndex(x=>x.id===c.id && x.upgraded===c.upgraded);
    if (idx>=0) Run.deck.splice(idx,1);
    Run.stats.cardsBurned++;
    Run.ash = Combat.ashPile.map(x=>({...x}));
    SFX.burn();
  }
}

function checkDeath() {
  // death if ended (burn failed) or draw+discard empty when need draw? handle in draw. Also if hand? 
  if (Combat.ended) return;
  if (Combat.drawPile.length===0 && Combat.discardPile.length===0 && Combat.hand.length===0) {
    Combat.ended = true; Combat.result='lose';
  }
}

function checkEnd() {
  const alive = Combat.enemies.some(e=>e.hp>0);
  if (!alive) {
    Combat.ended = true; Combat.result = 'win';
    // sync run
    syncRunAfterCombat(true);
    SFX.win();
  } else if (Combat.ended && Combat.result==='lose') {
    syncRunAfterCombat(false);
    SFX.lose();
  }
}

function syncRunAfterCombat(win) {
  Run.deck = Combat.drawPile.concat(Combat.discardPile).concat(Combat.hand).map(c=>({...c}));
  // remove ash already in ash pile
  Run.ash = Combat.ashPile.map(c=>({...c}));
  // Actually Run.deck should exclude ash; above includes only non-ash piles, good.
  Run.stats.turns += Combat.turn;
}

export function playCard(index, targetIndex) {
  if (Combat.ended) return false;
  const card = Combat.hand[index];
  if (!card) return false;
  if (!isPlayable(card)) { SFX.click(); return false; }
  const def = CARDS[card.id];
  const cost = card.upgraded ? def.cost : def.cost; // upgrades don't change cost here
  if (Combat.energy < cost) { SFX.click(); return false; }
  // targeting
  if (['strike','heavy','twin','ignite','exhaust','expose','weaken','kindle'].includes(card.id) && targetIndex === undefined) {
    // need target
    Combat.selectedCard = index;
    Combat.targeting = true;
    return 'target';
  }
  // play
  Combat.energy -= cost;
  // animation
  Combat.cardAnims.push({ index, t:0, card });
  // remove from hand
  Combat.hand.splice(index,1);
  if (Combat.selectedCard === index) { Combat.selectedCard=-1; Combat.targeting=false; }
  // effects
  applyCard(card, targetIndex);
  // move to discard unless exhaust
  const exhaustIds = ['energize','exhaust','ember'];
  const kindle = card.id==='kindle' || card.id==='ember' || card.id==='ashstorm';
  if (!exhaustIds.includes(card.id)) Combat.discardPile.push(card);
  // kindle burns handled in apply
  // relic kindle refund
  if (Run.relics.includes('kindle_refund') && (card.id==='kindle')) Combat.energy += 1;
  SFX.play();
  // check deaths
  for (const e of Combat.enemies) if (e.hp <= 0 && !e.dead) { e.dead=true; onEnemyDeath(e); }
  checkEnd();
  return true;
}

function applyCard(card, targetIndex) {
  const def = CARDS[card.id];
  const up = card.upgraded;
  const dmg = (base) => base + (Combat.playerStatuses.strength||0);
  const enemy = targetIndex!==undefined ? Combat.enemies[targetIndex] : null;
  switch(card.id) {
    case 'strike': {
      const v = up?9:6; dealDamage(enemy, v); break;
    }
    case 'heavy': { const v=up?16:12; dealDamage(enemy,v); break; }
    case 'twin': { const v=up?4:3; dealDamage(enemy,v); dealDamage(enemy,v); break; }
    case 'sweep': {
      const v=up?7:5;
      for (const e of Combat.enemies) if (e.hp>0) dealDamage(e,v);
      break;
    }
    case 'ward': { const v=up?9:6; Combat.playerBlock += v; break; }
    case 'bastion': { const v=up?16:12; Combat.playerBlock += v; break; }
    case 'draw2': { drawCards(up?3:2); break; }
    case 'energize': { Combat.energy += up?2:1; break; }
    case 'kindle': {
      const burnN = up?1:2;
      const dmgV = up?10:8;
      burnFromDeck(burnN, 'kindle');
      if (enemy) dealDamage(enemy, dmgV);
      break;
    }
    case 'rekindle': {
      const n = up?4:3;
      const drawN = up?2:1;
      for (let i=0;i<n;i++){ if(Combat.ashPile.length){ const c=Combat.ashPile.pop(); Combat.drawPile.push(c); Run.stats.ashRestored++; } }
      Run.ash = Combat.ashPile.map(c=>({...c}));
      drawCards(drawN);
      break;
    }
    case 'exhaust': {
      // exhaust a card in hand: remove first non-this? We'll exhaust first card in hand
      const v = up?12:9;
      if (Combat.hand.length>0) { const c=Combat.hand.shift(); Combat.ashPile.push(c); Run.ash=Combat.ashPile.map(x=>({...x})); }
      if (enemy) dealDamage(enemy,v);
      break;
    }
    case 'expose': {
      const v = up?3:2;
      if (enemy) enemy.statuses.exposed += v;
      break;
    }
    case 'weaken': {
      const v = up?3:2;
      if (enemy) enemy.statuses.weak += v;
      break;
    }
    case 'ignite': {
      const d = up?6:4; const b = up?4:3;
      if (enemy){ dealDamage(enemy,d); enemy.statuses.burning += b; }
      break;
    }
    case 'ember': {
      Combat.energy += 1;
      burnFromDeck(up?0:1, 'kindle');
      break;
    }
    case 'ashstorm': {
      const v = up?6:4;
      for (const e of Combat.enemies) if (e.hp>0) dealDamage(e,v);
      if (!up) burnFromDeck(1,'kindle');
      break;
    }
    case 'salvage': {
      while (Combat.ashPile.length) { const c=Combat.ashPile.pop(); Combat.drawPile.push(c); Run.stats.ashRestored++; }
      Run.ash = Combat.ashPile.map(c=>({...c}));
      if (up) drawCards(2);
      break;
    }
  }
  // exposed on enemy increases damage? handled in dealDamage if enemy.statuses.exposed
}

function dealDamage(enemy, base) {
  if (!enemy || enemy.hp <= 0) return;
  let dmg = base;
  if (enemy.statuses.exposed > 0) dmg = Math.floor(dmg*1.5);
  // enemy block
  if (enemy.block > 0) {
    const abs = Math.min(enemy.block, dmg);
    enemy.block -= abs;
    dmg -= abs;
  }
  if (dmg > 0) {
    enemy.hp = Math.max(0, enemy.hp - dmg);
    Run.stats.damageDealt += dmg;
    spawnDamage(enemy, dmg);
    SFX.hit();
    Combat.hitFlashes.push({ enemy, t:0.2 });
    if (dmg >= 8) Combat.screenShake = Math.min(15, Combat.screenShake+4);
  }
}

function spawnDamage(enemy, val) {
  Combat.damageNumbers.push({ x: enemy.renderX, y: enemy.renderY, val, t:1.0, color:'#fbbf24' });
}

export function spawnNumber(x,y,val,color) {
  Combat.damageNumbers.push({ x,y,val,t:1.0,color });
}

// helper to set enemy render positions later
export function setEnemyPositions(list) {
  Combat.enemies = list;
}