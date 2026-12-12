import { state } from './main.js';
import { Run } from './run-state.js';
import { Combat, playCard, endTurn } from './combat.js';
import { generateMap, availableNext, nodeById } from './map-gen.js';
import { CARDS } from './cards.js';
import { initRun } from './run-state.js';
import { startCombat } from './combat.js';
import { SFX } from './audio.js';
import { setMuted } from './audio.js';

export function handleKey(e, st) {
  if (e.key === 'm' || e.key === 'M') { st.muted = !st.muted; setMuted(st.muted); }
  if (e.key === 'Escape') {
    if (Combat.targeting) { Combat.targeting = false; Combat.selectedCard = -1; }
    st.deckViewOpen = false;
  }
  if (e.key === ' ' || e.key === 'e' || e.key === 'E') {
    if (st.screen === 'combat' && !Combat.ended) endTurn();
  }
  if (/^[1-8]$/.test(e.key)) {
    const i = Number(e.key) - 1;
    if (st.screen === 'combat' && i < Combat.hand.length) playCard(i);
  }
}

export function handleClick(x, y, st) {
  if (st.screen === 'title') {
    // start run
    if (x > 500 && x < 780 && y > 480 && y < 560) {
      initRun(String(Run.seed));
      st.rng = Run.rng;
      st.map = generateMap(Run.rng);
      Run.map = st.map;
      st.currentNode = st.map.nodes.find(n=>n.row===0);
      st.currentNode.visited = true;
      st.screen = 'map';
    }
    // mute
    if (x > 1180 && y < 40) { st.muted = !st.muted; setMuted(st.muted); }
    return;
  }
  if (st.screen === 'map') {
    // node clicks
    for (const n of st.map.nodes) {
      const pos = nodePos(n, st.map);
      if (Math.hypot(x-pos.x, y-pos.y) < 26) {
        // check available
        const cur = st.currentNode;
        const avail = cur ? availableNext(st.map, cur.id).map(n=>n.id) : [st.map.nodes.find(n=>n.row===0).id];
        if (avail.includes(n.id) || n.row===0) {
          st.currentNode = n;
          n.visited = true;
          enterNode(n, st);
        }
        return;
      }
    }
    // deck view button
    if (x > 1100 && y > 640) { st.deckViewOpen = !st.deckViewOpen; }
    return;
  }
  if (st.screen === 'combat') {
    // card clicks
    if (y > 560) {
      const idx = cardIndexAt(x, y);
      if (idx >= 0) { playCard(idx); return; }
    }
    // target selection
    if (Combat.targeting) {
      const ei = enemyIndexAt(x, y);
      if (ei >= 0) { playCard(Combat.selectedCard, ei); return; }
    }
    // end turn button
    if (x > 1080 && y > 600 && y < 690) { endTurn(); return; }
    // piles click (view) - deck/ash
    if (x < 120 && y > 560) { st.deckViewOpen = !st.deckViewOpen; }
    return;
  }
  if (st.screen === 'reward') {
    // pick card 0/1/2
    for (let i=0;i<3;i++){
      const cx = 360 + i*200, cy = 260;
      if (x > cx-70 && x < cx+70 && y > cy-110 && y < cy+110) {
        if (st.rewardCards[i]) {
          Run.deck.push({ id: st.rewardCards[i], upgraded: false });
          st.screen = 'map';
        }
        return;
      }
    }
    // skip
    if (x > 540 && x < 740 && y > 500 && y < 560) {
      Run.gold += 15;
      st.screen = 'map';
    }
    return;
  }
  if (st.screen === 'rest') {
    // rekindle
    if (x > 420 && x < 620 && y > 360 && y < 430) {
      // shuffle all ash into deck
      for (let i=0;i<Run.ash.length;i++) Run.deck.push(Run.ash.pop());
      Run.stats.ashRestored += Run.ash.length; // approximate
      Run.ash = [];
      st.screen = 'map';
    }
    // upgrade
    if (x > 660 && x < 860 && y > 360 && y < 430) {
      // upgrade a random deck card
      const candidates = Run.deck.filter(c=>!c.upgraded);
      if (candidates.length) {
        const c = candidates[Math.floor(Math.random()*candidates.length)];
        c.upgraded = true;
      }
      st.screen = 'map';
    }
    return;
  }
  if (st.screen === 'event') {
    // two choices
    if (x > 360 && x < 620 && y > 400 && y < 470) {
      // gain gold, burn 1 from deck? 
      Run.gold += 20;
      if (Run.deck.length > 5) Run.deck.splice(Math.floor(Math.random()*Run.deck.length),1);
      Run.stats.cardsBurned++;
      st.screen = 'map';
    }
    if (x > 660 && x < 920 && y > 400 && y < 470) {
      Run.deck.push({ id:'ward', upgraded:false });
      st.screen = 'map';
    }
    return;
  }
  if (st.screen === 'treasure') {
    st.screen = 'map';
    return;
  }
  if (st.screen === 'victory' || st.screen === 'defeat') {
    if (x > 520 && x < 760 && y > 520 && y < 600) {
      // restart
      location.reload();
    }
    return;
  }
}

function nodePos(n, map) {
  const rowNodes = map.nodes.filter(x=>x.row===n.row);
  const idx = rowNodes.indexOf(n);
  const count = rowNodes.length;
  const x = 200 + (idx+0.5)*(900/count) + (count===1?250:0);
  const y = 720 - 120 - n.row*60;
  return { x, y };
}
export { nodePos };

function cardIndexAt(x,y) {
  // hand fanned bottom
  const n = Combat.hand.length;
  const cx = 640;
  const baseY = 660;
  for (let i=0;i<n;i++){
    const angle = (i - (n-1)/2)*0.12;
    const hx = cx + (i - (n-1)/2)*110;
    const hy = baseY - Math.abs(i-(n-1)/2)*8;
    if (Math.hypot(x-hx, y-hy) < 70) return i;
  }
  return -1;
}

function enemyIndexAt(x,y) {
  for (let i=0;i<Combat.enemies.length;i++){
    const e = Combat.enemies[i];
    if (e.hp <= 0) continue;
    if (Math.hypot(x-e.renderX, y-e.renderY) < 90) return i;
  }
  return -1;
}

export function enterNode(n, st) {
  if (n.type === 'fight') {
    const types = pickEnemies(st.rng, 1+Math.floor(st.rng.next()*2));
    startCombat(types, st.rng);
    st.screen = 'combat';
  } else if (n.type === 'elite') {
    const types = [st.rng.next()<0.5?'elite_brute':'elite_knight'];
    startCombat(types, st.rng);
    st.screen = 'combat';
  } else if (n.type === 'boss') {
    startCombat(['boss'], st.rng);
    st.screen = 'combat';
  } else if (n.type === 'rest') {
    st.screen = 'rest';
  } else if (n.type === 'event') {
    st.screen = 'event';
  } else if (n.type === 'treasure') {
    // relic
    const relics = ['ward_charm','ember_core','kindle_refund','ash_return','draw_boost','strength_ring'];
    const r = relics[Math.floor(st.rng.next()*relics.length)];
    if (!Run.relics.includes(r)) Run.relics.push(r);
    st.screen = 'treasure';
  }
}

function pickEnemies(rng, count) {
  const pool = ['ashling','emberimp','warder','thief','curser','brute'];
  const res = [];
  for (let i=0;i<count;i++) res.push(rng.pick(pool));
  return res;
}

// after combat ends, caller (render/combat) should transition; handle in checkCombatEnd
export function checkCombatEnd(st) {
  if (st.screen !== 'combat') return;
  if (!Combat.ended) return;
  // sync run already in combat; 
  if (Combat.result === 'win') {
    Run.stats.floors++;
    // reward
    st.rewardCards = [randomCard(st.rng), randomCard(st.rng), randomCard(st.rng)];
    // boss?
    if (st.currentNode && st.currentNode.type === 'boss') {
      st.screen = 'victory';
      st.grade = gradeRun();
    } else {
      st.screen = 'reward';
    }
  } else {
    st.screen = 'defeat';
    st.grade = 'F';
  }
}

function randomCard(rng) {
  const ids = Object.keys(CARDS).filter(id=>id!=='ashwisp');
  return rng.pick(ids);
}

if (typeof window !== 'undefined') window.__enterNode = enterNode;
function gradeRun() {
  const s = Run.stats;
  if (s.floors >= 8) return 'S';
  if (s.floors >= 6) return 'A';
  if (s.floors >= 4) return 'B';
  return 'C';
}