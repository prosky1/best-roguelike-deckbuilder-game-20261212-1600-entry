import { CARDS, cardFx, cardName, isPlayable, needsTarget } from './cards.js';
import { makeEnemy, rollIntent } from './enemies.js';
import { relicValue } from './relics.js';
import { Run } from './run-state.js';
import { SFX } from './audio.js';

export const Combat = {
  enemies:[], playerBlock:0, energy:3, maxEnergy:3,
  hand:[], drawPile:[], discardPile:[], ashPile:[],
  selectedCard:-1, targeting:false, turn:0, ended:false, result:null,
  damageNumbers:[], hitFlashes:[], cardAnims:[], screenShake:0,
  playerStatuses:{ burning:0, weak:0, exposed:0, strength:0 },
  log:[], drewOnBurn:false,
};
let rng = null;
export function logLine(s){ Combat.log.push(s); if (Combat.log.length>5) Combat.log.shift(); }
export function lifeTotal(){ return Combat.drawPile.length + Combat.discardPile.length + Combat.hand.length; }

export function startCombat(enemyTypes, r, floor=1){
  rng = r;
  const n = enemyTypes.length;
  Combat.enemies = enemyTypes.map((t,i)=>{
    const e = makeEnemy(t, r, floor);
    e.renderX = n===1 ? 830 : (enemyTypes.includes('boss') ? 680 + i*340 : 640 + i*300);
    e.renderY = e.kind==='boss' ? 292 : 272;
    return e;
  });
  Combat.maxEnergy = 3 + Math.min(1, relicValue(Run.relics,'maxEnergy'));
  Combat.energy = Combat.maxEnergy;
  Combat.hand = [];
  Combat.drawPile = shuffle(Run.deck.map(c=>({...c})));
  Combat.discardPile = [];
  Combat.ashPile = Run.ash.map(c=>({...c}));
  Combat.selectedCard = -1; Combat.targeting = false;
  Combat.turn = 0; Combat.ended = false; Combat.result = null;
  Combat.damageNumbers = []; Combat.hitFlashes = []; Combat.cardAnims = [];
  Combat.screenShake = 0; Combat.log = []; Combat.drewOnBurn = false;
  Combat.playerStatuses = { burning:0, weak:0, exposed:0,
    strength: relicValue(Run.relics,'strength') };
  Combat.playerBlock = relicValue(Run.relics,'startWard');
  logLine('Foes show intent + NEXT. Plan two turns.');
  startPlayerTurn(true);
}
function shuffle(a){
  const x = a.slice();
  for (let i=x.length-1;i>0;i--){ const j=Math.floor((rng?rng.next():Math.random())*(i+1)); [x[i],x[j]]=[x[j],x[i]]; }
  return x;
}
function drawCards(n){
  for (let i=0;i<n;i++){
    if (Combat.hand.length>=8) break;
    if (!Combat.drawPile.length){
      if (!Combat.discardPile.length) break;
      Combat.drawPile = shuffle(Combat.discardPile); Combat.discardPile = [];
    }
    if (Combat.drawPile.length) Combat.hand.push(Combat.drawPile.pop());
  }
}
function startPlayerTurn(first){
  Combat.turn++;
  Combat.energy = Combat.maxEnergy;
  Combat.drewOnBurn = false;
  if (Combat.playerStatuses.burning>0){
    logLine('Burning sears your deck for '+Combat.playerStatuses.burning+'.');
    burnFromDeck(Combat.playerStatuses.burning,'burning');
    Combat.playerStatuses.burning--;
    if (Combat.ended) return;
  }
  if (!first) Combat.playerBlock = 0;
  Combat.playerBlock += relicValue(Run.relics,'wardPerTurn');
  const want = 5 + (first ? relicValue(Run.relics,'firstDraw') : 0);
  drawCards(Math.max(0, want - Combat.hand.length));
  checkDeath();
}
export function endTurn(){
  if (Combat.ended) return;
  SFX.endturn();
  for (const c of Combat.hand) Combat.discardPile.push(c);
  Combat.hand = []; Combat.selectedCard = -1; Combat.targeting = false;
  enemyTurn();
  if (Combat.ended) return;
  for (const e of Combat.enemies) if (e.hp>0) rollIntent(e, rng);
  startPlayerTurn(false);
}
function enemyTurn(){
  for (const e of Combat.enemies){
    if (e.hp<=0 || !e.intent) continue;
    const it = e.intent;
    if (it.type==='attack'){
      let dmg = it.value;
      if (e.statuses.weak>0) dmg = Math.max(1, Math.floor(dmg*0.75));
      if (Combat.playerStatuses.exposed>0) dmg = Math.floor(dmg*1.5);
      logLine(e.name+' hits for '+dmg+'.');
      damagePlayer(dmg);
    } else if (it.type==='ward'){
      e.block += it.value; spawnNumber(e.renderX, e.renderY-90, '+'+it.value+' WARD', '#60a5fa');
      logLine(e.name+' gains '+it.value+' Ward.');
    } else if (it.type==='curse'){
      Combat.discardPile.push({id:'ashwisp',upgraded:false});
      logLine(e.name+' curses you: Ash Wisp.');
    } else if (it.type==='burn'){
      logLine(e.name+' burns '+it.value+' from your deck.');
      burnFromDeck(it.value,'enemy');
    } else if (it.type==='steal'){
      Combat.energy = Math.max(0, Combat.energy-it.value);
      logLine(e.name+' steals 1 energy.');
    } else if (it.type==='expose'){
      Combat.playerStatuses.exposed += it.value;
      logLine(e.name+' exposes you '+it.value+'.');
    }
    if (Combat.ended) return;
    if (e.statuses.burning>0){
      e.hp = Math.max(0, e.hp-e.statuses.burning);
      spawnNumber(e.renderX, e.renderY-70, '-'+e.statuses.burning+' BURN', '#fb923c');
      logLine('Burning bites '+e.name+' for '+e.statuses.burning+'.');
      e.statuses.burning = Math.max(0, e.statuses.burning-1);
    }
    if (e.statuses.weak>0) e.statuses.weak--;
    if (e.statuses.exposed>0) e.statuses.exposed--;
  }
  if (Combat.playerStatuses.exposed>0) Combat.playerStatuses.exposed--;
  reapDead(); checkEnd();
}
function reapDead(){
  for (const e of Combat.enemies) if (e.hp<=0 && !e.dead){
    e.dead = true;
    logLine(e.name+' falls to ash.');
    if (e.kind==='elite'){
      const n = relicValue(Run.relics,'ashOnElite');
      if (n) restoreAsh(n);
    }
  }
}
export function restoreAsh(n){
  let done = 0;
  for (let i=0;i<n && Combat.ashPile.length;i++){ Combat.drawPile.push(Combat.ashPile.pop()); done++; }
  if (done){ Run.stats.ashRestored += done; Run.ash = Combat.ashPile.map(c=>({...c})); }
  return done;
}
function damagePlayer(amount){
  let rem = amount;
  if (Combat.playerBlock>0){
    const absorbed = Math.min(Combat.playerBlock, rem);
    Combat.playerBlock -= absorbed; rem -= absorbed;
    if (absorbed) logLine('Ward absorbs '+absorbed+'.');
  }
  if (rem>0){
    logLine(rem+' past Ward burns your deck.');
    burnFromDeck(rem,'damage');
    Combat.screenShake = Math.min(20, Combat.screenShake+rem);
  }
  spawnNumber(150, 330, '-'+amount, '#ef4444');
  checkDeath();
}
export function burnFromDeck(n, reason){
  let burned = 0;
  for (let i=0;i<n;i++){
    if (!Combat.drawPile.length){
      if (!Combat.discardPile.length){ Combat.ended=true; Combat.result='lose'; return burned; }
      Combat.drawPile = shuffle(Combat.discardPile); Combat.discardPile = [];
    }
    if (!Combat.drawPile.length){ Combat.ended=true; Combat.result='lose'; return burned; }
    const c = Combat.drawPile.pop();
    Combat.ashPile.push(c); burned++;
    Run.stats.cardsBurned++;
    Run.ash = Combat.ashPile.map(x=>({...x}));
    SFX.burn();
  }
  if (burned){
    spawnNumber(1150, 470, 'BURNED '+burned, '#fb923c');
    if (!Combat.drewOnBurn && relicValue(Run.relics,'drawOnBurn')>0 && Combat.hand.length){
      Combat.drewOnBurn = true; drawCards(1); logLine('Ash Reader: draw 1.');
    }
  }
  return burned;
}
function checkDeath(){
  if (Combat.ended) return;
  if (!Combat.drawPile.length && !Combat.discardPile.length && !Combat.hand.length){
    Combat.ended = true; Combat.result = 'lose';
  }
}
function checkEnd(){
  if (!Combat.enemies.some(e=>e.hp>0)){
    Combat.ended = true; Combat.result = 'win';
    const mercy = 1 + relicValue(Run.relics,'mercyAsh');
    const back = restoreAsh(mercy);
    if (back) logLine('Ember mercy: '+back+' Ash returns.');
    syncRun(); SFX.win();
  } else if (Combat.ended && Combat.result==='lose'){ syncRun(); SFX.lose(); }
}
function syncRun(){
  Run.deck = Combat.drawPile.concat(Combat.discardPile).concat(Combat.hand).map(c=>({...c}));
  Run.ash = Combat.ashPile.map(c=>({...c}));
  Run.stats.turns += Combat.turn;
}
export function playCard(index, targetIndex){
  if (Combat.ended) return false;
  const card = Combat.hand[index];
  if (!card || !isPlayable(card)){ SFX.click(); return false; }
  const def = CARDS[card.id];
  if (Combat.energy < def.cost){ SFX.click(); return false; }
  if (needsTarget(card) && targetIndex===undefined){
    Combat.selectedCard = index; Combat.targeting = true; return 'target';
  }
  Combat.energy -= def.cost;
  Combat.cardAnims.push({ index, t:0, card });
  Combat.hand.splice(index,1);
  Combat.selectedCard = -1; Combat.targeting = false;
  logLine('Played '+cardName(card)+'.');
  applyFx(card, targetIndex);
  if (!cardFx(card).exhaust) Combat.discardPile.push(card);
  if (def.type==='kindle' && relicValue(Run.relics,'kindleRefund')>0) Combat.energy += 1;
  SFX.play();
  reapDead(); checkEnd(); checkDeath();
  if (Combat.ended && Combat.result==='lose') syncRun();
  return true;
}
function applyFx(card, targetIndex){
  const fx = cardFx(card);
  const foe = targetIndex!==undefined ? Combat.enemies[targetIndex] : null;
  const foes = fx.all ? Combat.enemies.filter(e=>e.hp>0) : (foe ? [foe] : []);
  if (fx.burnDeck) burnFromDeck(fx.burnDeck,'kindle');
  if (Combat.ended) return;
  if (fx.exhaustHand && Combat.hand.length){
    const c = Combat.hand.shift();
    Combat.ashPile.push(c); Run.ash = Combat.ashPile.map(x=>({...x}));
    logLine('Exhausted '+cardName(c)+' to Ash.');
  }
  for (const e of foes){
    if (fx.dmg) for (let h=0;h<(fx.hits||1);h++) dealDamage(e, fx.dmg);
    if (fx.burning) e.statuses.burning += fx.burning;
    if (fx.weak) e.statuses.weak += fx.weak;
    if (fx.exposed) e.statuses.exposed += fx.exposed;
  }
  if (fx.ward) Combat.playerBlock += fx.ward;
  if (fx.strength) Combat.playerStatuses.strength += fx.strength;
  if (fx.energy) Combat.energy += fx.energy;
  if (fx.rekindle){
    const back = restoreAsh(fx.rekindle);
    if (back) logLine(back+' Ash shuffles back into deck.');
  }
  if (fx.draw) drawCards(fx.draw);
}
function dealDamage(enemy, base){
  if (!enemy || enemy.hp<=0) return;
  let dmg = base + (Combat.playerStatuses.strength||0);
  if (enemy.statuses.exposed>0) dmg = Math.floor(dmg*1.5);
  if (enemy.block>0){
    const abs = Math.min(enemy.block, dmg);
    enemy.block -= abs; dmg -= abs;
    if (abs) spawnNumber(enemy.renderX, enemy.renderY-80, 'WARD -'+abs, '#60a5fa');
  }
  if (dmg>0){
    enemy.hp = Math.max(0, enemy.hp-dmg);
    Run.stats.damageDealt += dmg;
    spawnNumber(enemy.renderX, enemy.renderY-40, '-'+dmg, '#fbbf24');
    SFX.hit();
    Combat.hitFlashes.push({ enemy, t:0.25 });
    if (dmg>=8) Combat.screenShake = Math.min(15, Combat.screenShake+4);
  }
}
export function spawnNumber(x,y,val,color){
  Combat.damageNumbers.push({ x, y, val, t:1.0, color });
}
// Winner-pattern forecast: what ending the turn right now costs,
// computed from live intents + Ward, plus hand damage potential.
export function forecast(){
  let incoming = 0, burns = 0; const extras = [];
  for (const e of Combat.enemies){
    if (e.hp<=0 || !e.intent) continue;
    const it = e.intent;
    if (it.type==='attack'){
      let d = it.value;
      if (e.statuses.weak>0) d = Math.max(1, Math.floor(d*0.75));
      if (Combat.playerStatuses.exposed>0) d = Math.floor(d*1.5);
      incoming += d;
    } else if (it.type==='burn'){ burns += it.value; extras.push('burn '+it.value); }
    else if (it.type==='curse') extras.push('curse');
    else if (it.type==='steal') extras.push('steal energy');
    else if (it.type==='expose') extras.push('expose '+it.value);
    else if (it.type==='ward') extras.push(e.name+' +'+it.value+' Ward');
  }
  const pastWard = Math.max(0, incoming - Combat.playerBlock);
  const totalBurn = pastWard + burns;
  let handDmg = 0;
  for (const c of Combat.hand){
    const fx = cardFx(c);
    if (fx.dmg && CARDS[c.id].cost <= Combat.energy) handDmg += fx.dmg*(fx.hits||1) + (Combat.playerStatuses.strength||0);
  }
  const weakest = Combat.enemies.filter(e=>e.hp>0).sort((a,b)=>a.hp-b.hp)[0];
  return { incoming, pastWard, burns, totalBurn, extras, handDmg,
    life: lifeTotal(), lethal: totalBurn >= lifeTotal(),
    weakest: weakest ? weakest.name+' '+weakest.hp+' HP' : '' };
}
