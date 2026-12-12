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
    st.currentNode = st.map.nodes.find(x=>x.row===0);
    // combat with 2 enemies
    startCombat(['ashling','curser'], Run.rng);
    // set a couple cards played? just start
    // deal a damage number for visual
    Combat.damageNumbers.push({ x: 360, y: 250, val: 8, t: 1.0, color: '#fbbf24' });
    Combat.playerBlock = 6;
    Combat.energy = 2;
    st.screen = 'combat';
  } else if (n === 'map' || n === '2') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    // mark some visited
    const nodes = st.map.nodes;
    nodes.filter(n=>n.row<=3).forEach(n=>n.visited=true);
    st.currentNode = nodes.find(n=>n.row===3 && n.col===0);
    if (st.currentNode) st.currentNode.visited = true;
    st.screen = 'map';
  } else if (n === 'reward' || n === '3') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    st.rewardCards = ['strike','ward','kindle'];
    st.screen = 'reward';
  } else if (n === 'boss' || n === '4') {
    initRun('1'); st.rng = Run.rng;
    st.map = generateMap(Run.rng); Run.map = st.map;
    startCombat(['boss'], Run.rng);
    Combat.playerBlock = 10;
    Combat.energy = 3;
    st.screen = 'combat';
  }
}