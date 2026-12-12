import { state } from './main.js';
import { Run } from './run-state.js';
import { startCombat, Combat } from './combat.js';
import { generateMap } from './map-gen.js';
import { initRun } from './run-state.js';

export function shotScene(name, st) {
  const n = name.toLowerCase();
  if (n === 'cover' || n === '1' || n === 'combat') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    st.currentNode = st.map.nodes.find(x=>x.row===2);
    if (st.currentNode) st.currentNode.visited = true;
    Run.relics = ['ward_charm','ember_core'];
    Run.gold = 37;
    Run.stats.floors = 3;
    startCombat(['brute','curser'], Run.rng);
    // varied hand
    Combat.hand = [
      { id:'kindle', upgraded:false },
      { id:'sweep', upgraded:false },
      { id:'ward', upgraded:true },
      { id:'strike', upgraded:false },
      { id:'draw2', upgraded:false },
    ];
    Combat.playerBlock = 8;
    Combat.energy = 2;
    Combat.ashPile = [{id:'strike',upgraded:false},{id:'ward',upgraded:false}];
    Run.ash = Combat.ashPile.map(c=>({...c}));
    // intents
    Combat.enemies[0].intent = { type:'burn', value:7, label:'BURNS 7' };
    if (Combat.enemies[1]) Combat.enemies[1].intent = { type:'curse', value:1, label:'CURSE: Ash Wisp' };
    Combat.damageNumbers.push({ x: Combat.enemies[0].renderX, y: Combat.enemies[0].renderY-40, val: '-8', t: 1.0, color: '#ef4444' });
    Combat.damageNumbers.push({ x: 1070, y: 720-95-40, val: 'BURNED 2', t: 1.0, color: '#f97316' });
    st.screen = 'combat';
  } else if (n === 'map' || n === '2') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    const nodes = st.map.nodes;
    nodes.filter(x=>x.row<=4).forEach(x=>x.visited=true);
    st.currentNode = nodes.find(x=>x.row===4 && x.col===0) || nodes.find(x=>x.row===4);
    if (st.currentNode) st.currentNode.visited = true;
    st.deckViewOpen = false;
    st.screen = 'map';
  } else if (n === 'reward' || n === '3') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    st.rewardCards = ['strike','bastion','salvage'];
    st.screen = 'reward';
  } else if (n === 'boss' || n === '4') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    Run.relics = ['ward_charm','ember_core','ash_return'];
    Run.gold = 64;
    Run.stats.floors = 7;
    startCombat(['boss','ashling'], Run.rng);
    Combat.hand = [
      { id:'kindle', upgraded:true },
      { id:'ashstorm', upgraded:false },
      { id:'ward', upgraded:false },
      { id:'ignite', upgraded:true },
      { id:'rekindle', upgraded:false },
    ];
    Combat.playerBlock = 12;
    Combat.energy = 3;
    Combat.enemies[0].intent = { type:'burn', value:4, label:'BURN 4' };
    if (Combat.enemies[1]) Combat.enemies[1].intent = { type:'attack', value:5, label:'ATTACK 5' };
    st.screen = 'combat';
  }
}