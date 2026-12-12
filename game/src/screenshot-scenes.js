import { Run, initRun } from './run-state.js';
import { startCombat, Combat, logLine } from './combat.js';
import { generateMap } from './map-gen.js';

// Deterministic scenes for screenshots (?shot=cover|map|reward|boss).
// Every number shown is a real game state the engine can produce.
export function shotScene(name, st){
  const n = name.toLowerCase();
  initRun('1'); st.rng = Run.rng;
  st.map = generateMap(Run.rng); Run.map = st.map;
  if (n==='cover' || n==='1' || n==='combat'){
    st.currentNode = st.map.nodes.find(x=>x.row===3);
    st.map.nodes.filter(x=>x.row<=3).forEach(x=>x.visited=true);
    Run.relics = ['ward_charm','ember_core'];
    Run.gold = 37; Run.stats.floors = 3;
    startCombat(['brute_iron','curser'], Run.rng, 4);
    Combat.hand = [
      {id:'kindle',upgraded:false},
      {id:'pyre_wave',upgraded:false},
      {id:'ward',upgraded:true},
      {id:'saint_brand',upgraded:false},
      {id:'draw2',upgraded:false},
    ];
    Combat.turn = 3;
    Combat.playerBlock = 8;
    Combat.energy = 2;
    Combat.ashPile = [{id:'strike',upgraded:false},{id:'ward',upgraded:false}];
    Run.ash = Combat.ashPile.map(c=>({...c}));
    Combat.enemies[0].hp = 20;
    Combat.enemies[0].statuses.burning = 3;
    Combat.enemies[0].intent = {type:'attack',value:7,label:'ATTACK 7'};
    Combat.enemies[0].nextIntent = {type:'ward',value:5,label:'WARD +5'};
    Combat.enemies[1].statuses.exposed = 2;
    Combat.enemies[1].intent = {type:'curse',value:1,label:'CURSE: Ash Wisp'};
    Combat.enemies[1].nextIntent = {type:'attack',value:5,label:'ATTACK 5'};
    Combat.log = [];
    logLine('Played Ignite. Burning 3 on Iron Ash Brute.');
    logLine('Burning bites Iron Ash Brute for 3.');
    logLine('Turn 3: intents show 7 + curse. Ward 8 covers it.');
    Combat.damageNumbers.push({x:Combat.enemies[0].renderX+40,y:Combat.enemies[0].renderY-56,val:'-8',t:0.92,color:'#fbbf24'});
    st.screen = 'combat';
  } else if (n==='map' || n==='2'){
    st.currentNode = st.map.nodes.find(x=>x.row===5 && x.col===0) || st.map.nodes.find(x=>x.row===5);
    // mark one real walked path back to floor 1
    let cur = st.currentNode;
    while (cur){
      cur.visited = true;
      const incoming = st.map.edges.filter(e=>e.to===cur.id);
      cur = incoming.length ? st.map.nodes.find(n=>n.id===incoming[0].from) : null;
    }
    Run.gold = 54; Run.relics = ['ward_charm','ember_core','gold_chalice'];
    Run.ash = [{id:'strike',upgraded:false},{id:'ward',upgraded:false},{id:'twin',upgraded:false}];
    st.screen = 'map';
  } else if (n==='reward' || n==='3'){
    st.currentNode = st.map.nodes.find(x=>x.row===3);
    Run.gold = 49; Run.relics = ['ward_charm','ember_core'];
    st.rewardCards = ['saint_sacrifice','pyre_phoenix','ashen_aegis'];
    st.screen = 'reward';
  } else if (n==='boss' || n==='4'){
    st.currentNode = st.map.nodes.find(x=>x.row===11);
    st.map.nodes.filter(x=>x.row<=11).forEach(x=>x.visited=true);
    Run.relics = ['ward_charm','ember_core','ash_return'];
    Run.gold = 64; Run.stats.floors = 11;
    startCombat(['boss','ashling_frenzied'], Run.rng, 12);
    Combat.hand = [
      {id:'kindle',upgraded:true},
      {id:'ashstorm',upgraded:false},
      {id:'ward',upgraded:false},
      {id:'saint_offering',upgraded:false},
      {id:'rekindle',upgraded:false},
    ];
    Combat.turn = 2;
    Combat.playerBlock = 12;
    Combat.energy = 3;
    Combat.enemies[0].intent = {type:'attack',value:9,label:'ATTACK 9'};
    Combat.enemies[0].nextIntent = {type:'burn',value:1,label:'BURN 1'};
    Combat.enemies[1].intent = {type:'attack',value:7,label:'ATTACK 7'};
    Combat.enemies[1].nextIntent = {type:'ward',value:4,label:'WARD +4'};
    Combat.log = [];
    logLine('The Cold Hearth wakes. Phase 1 of 3.');
    logLine('Ward 12 covers 9. The Ashling is the problem.');
    Combat.damageNumbers.push({x:Combat.enemies[0].renderX+52,y:Combat.enemies[0].renderY-70,val:'-10',t:0.92,color:'#fbbf24'});
    st.screen = 'combat';
  }
}
