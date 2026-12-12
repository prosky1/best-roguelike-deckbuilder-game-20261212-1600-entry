import { Run, initRun } from './run-state.js';
import { Combat, playCard, endTurn, startCombat } from './combat.js';
import { generateMap, availableNext, FLOORS } from './map-gen.js';
import { rewardPool } from './cards.js';
import { NORMAL_FOES, ELITE_FOES } from './enemies.js';
import { unownedRelics, relicValue } from './relics.js';
import { pickEvent } from './events.js';
import { setMuted } from './audio.js';

// Shared layout constants — render.js draws exactly these rects.
export const LAYOUT = {
  hudButtons: [ ['MAP',1022], ['CODEX',1106], ['HELP',1196] ], // y 6..34, w 76
  endTurn: { x:1072, y:548, w:192, h:74 },
  handY: 592, cardW: 118, cardH: 168,
  rewardY: 310, rewardX: [340, 640, 940],
  choiceA: { x:330, y:430, w:290, h:72 },
  choiceB: { x:660, y:430, w:290, h:72 },
  startBtn: { x:550, y:468, w:300, h:62 },
};
export function handX(i, n){
  const spacing = Math.min(130, 780/Math.max(1,n));
  return 640 + (i-(n-1)/2)*spacing;
}
export function nodePos(n, map){
  const rowNodes = map.nodes.filter(x=>x.row===n.row);
  const idx = rowNodes.indexOf(n);
  return { x: 640 + (idx-(rowNodes.length-1)/2)*170,
           y: 648 - n.row*46 };
}
const inRect = (x,y,r)=> x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h;

export function handleKey(e, st){
  const k = e.key.toLowerCase();
  if (k==='m'){ st.muted=!st.muted; setMuted(st.muted); }
  if (k==='escape'){ Combat.targeting=false; Combat.selectedCard=-1; st.overlay=null; }
  if (k==='h') st.overlay = st.overlay==='help' ? null : 'help';
  if (k==='c') st.overlay = st.overlay==='codex' ? null : 'codex';
  if (k==='v') st.overlay = st.overlay==='deck' ? null : 'deck';
  if ((e.key===' '||k==='e') && st.screen==='combat' && !Combat.ended && !st.overlay) endTurn();
  if (/^[1-8]$/.test(e.key) && st.screen==='combat'){
    const i = Number(e.key)-1;
    if (i<Combat.hand.length) playCard(i);
  }
}
export function handleClick(x, y, st){
  if (st.overlay){ st.overlay=null; return; }
  // HUD buttons work on every screen
  if (y>=6 && y<=34) for (const [label,bx] of LAYOUT.hudButtons)
    if (x>=bx && x<=bx+76){ st.overlay = label.toLowerCase(); return; }

  if (st.screen==='title'){
    if (inRect(x,y,LAYOUT.startBtn)){
      initRun(String(Run.seed));
      st.rng = Run.rng; st.map = generateMap(Run.rng); Run.map = st.map;
      st.currentNode = null; // floor-1 node is the first click
      st.screen = 'map';
    }
    return;
  }
  if (st.screen==='map'){
    for (const n of st.map.nodes){
      const p = nodePos(n, st.map);
      if (Math.hypot(x-p.x,y-p.y)<27){
        const avail = st.currentNode
          ? availableNext(st.map, st.currentNode.id).map(m=>m.id) : [0];
        if (avail.includes(n.id)){ st.currentNode=n; n.visited=true; enterNode(n,st); }
        return;
      }
    }
    return;
  }
  if (st.screen==='combat'){
    if (Combat.targeting){
      const ei = Combat.enemies.findIndex(e=>e.hp>0 && Math.hypot(x-e.renderX,y-e.renderY)<100);
      if (ei>=0){ playCard(Combat.selectedCard, ei); return; }
      Combat.targeting=false; Combat.selectedCard=-1; return;
    }
    const n = Combat.hand.length;
    for (let i=n-1;i>=0;i--){
      const hx = handX(i,n);
      if (Math.abs(x-hx)<=LAYOUT.cardW/2 && Math.abs(y-LAYOUT.handY)<=LAYOUT.cardH/2){
        playCard(i); return;
      }
    }
    if (inRect(x,y,LAYOUT.endTurn)){ endTurn(); return; }
    if (x<230 && y>500) st.overlay='deck';
    return;
  }
  if (st.screen==='reward'){
    for (let i=0;i<3;i++)
      if (Math.abs(x-LAYOUT.rewardX[i])<95 && Math.abs(y-LAYOUT.rewardY)<140){
        if (st.rewardCards[i]) Run.deck.push({id:st.rewardCards[i],upgraded:false});
        st.screen='map'; return;
      }
    if (x>540 && x<740 && y>500 && y<556){ Run.gold+=15; st.screen='map'; }
    return;
  }
  if (st.screen==='rest'){
    if (inRect(x,y,LAYOUT.choiceA)){
      const back = Run.ash.length;
      while (Run.ash.length) Run.deck.push(Run.ash.pop());
      Run.stats.ashRestored += back;
      st.screen='map';
    } else if (inRect(x,y,LAYOUT.choiceB)){
      upgradeRandom(st,1); st.screen='map';
    }
    return;
  }
  if (st.screen==='event' && st.event){
    if (inRect(x,y,LAYOUT.choiceA)){ applyEventChoice(st.event.a.fx, st); st.screen='map'; }
    else if (inRect(x,y,LAYOUT.choiceB)){ applyEventChoice(st.event.b.fx, st); st.screen='map'; }
    return;
  }
  if (st.screen==='treasure'){ st.screen='map'; return; }
  if (st.screen==='victory' || st.screen==='defeat'){
    if (x>520 && x<760 && y>520 && y<600) location.reload();
  }
}
function upgradeRandom(st, count){
  for (let i=0;i<count;i++){
    const cands = Run.deck.filter(c=>!c.upgraded);
    if (!cands.length) break;
    cands[Math.floor(st.rng.next()*cands.length)].upgraded = true;
  }
}
export function applyEventChoice(fx, st){
  if (fx.gold) Run.gold = Math.max(0, Run.gold + fx.gold);
  if (fx.burnDeck) for (let i=0;i<fx.burnDeck && Run.deck.length>5;i++){
    const idx = Math.floor(st.rng.next()*Run.deck.length);
    Run.ash.push(Run.deck.splice(idx,1)[0]); Run.stats.cardsBurned++;
  }
  if (fx.gainCard) Run.deck.push({id:fx.gainCard,upgraded:false});
  if (fx.deckCard) Run.deck.push({id:st.rng.pick(rewardPool()),upgraded:false});
  if (fx.upgrade) upgradeRandom(st, fx.upgrade);
  if (fx.restoreAsh) for (let i=0;i<fx.restoreAsh && Run.ash.length;i++){
    Run.deck.push(Run.ash.pop()); Run.stats.ashRestored++;
  }
  if (fx.removeCurse){
    const idx = Run.deck.findIndex(c=>c.id==='ashwisp');
    if (idx>=0) Run.deck.splice(idx,1);
  }
  if (fx.relic) gainRelic(st);
}
export function gainRelic(st){
  const pool = unownedRelics(Run.relics);
  if (!pool.length){ Run.gold += 40; return null; }
  const id = pool[Math.floor(st.rng.next()*pool.length)];
  Run.relics.push(id); st.lastRelic = id;
  return id;
}
export function enterNode(n, st){
  const floor = n.row+1;
  Run.floor = n.row;
  if (n.type==='fight'){
    const count = floor<=2 ? 1 : (st.rng.next() < (floor>=8?0.75:0.55) ? 2 : 1);
    const types = [];
    for (let i=0;i<count;i++) types.push(st.rng.pick(NORMAL_FOES));
    startCombat(types, st.rng, floor); st.screen='combat';
  } else if (n.type==='elite'){
    startCombat([st.rng.pick(ELITE_FOES)], st.rng, floor); st.screen='combat';
  } else if (n.type==='boss'){
    startCombat(['boss','ashling'], st.rng, floor); st.screen='combat';
  } else if (n.type==='rest'){ st.screen='rest'; }
  else if (n.type==='event'){ st.event = pickEvent(st.rng, floor); st.screen='event'; }
  else if (n.type==='treasure'){ gainRelic(st); st.screen='treasure'; }
}
export function checkCombatEnd(st){
  if (st.screen!=='combat' || !Combat.ended) return;
  if (Combat.result==='win'){
    Run.stats.floors++;
    Run.gold += 12 + relicValue(Run.relics,'goldBonus');
    if (st.currentNode && st.currentNode.type==='boss'){
      st.screen='victory'; st.grade = gradeRun();
    } else {
      const pool = rewardPool();
      st.rewardCards = [st.rng.pick(pool), st.rng.pick(pool), st.rng.pick(pool)];
      st.screen='reward';
    }
  } else { st.screen='defeat'; st.grade='F'; }
}
function gradeRun(){
  const s = Run.stats;
  if (s.cardsBurned<=25) return 'S';
  if (s.cardsBurned<=45) return 'A';
  if (s.cardsBurned<=70) return 'B';
  return 'C';
}
export { FLOORS };
