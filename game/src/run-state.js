import { RNG, hashSeed } from './random.js';

export const Run = {
  seed: 1,
  rng: null,
  floor: 0, // current row index 0..11, boss at 11 (12 floors, 3 acts)
  node: null, // current map node id
  map: null, // {nodes:[], edges:[]}
  deck: [], // card instances {id, upgraded}
  ash: [], // burned cards
  discard: [],
  draw: [],
  hand: [],
  relics: [],
  gold: 0,
  stats: { floors:0, cardsBurned:0, ashRestored:0, turns:0, damageDealt:0 },
  started: false,
};

export function initRun(seedStr) {
  const seed = /^\d+$/.test(seedStr) ? Number(seedStr) : hashSeed(seedStr || 'burnward');
  Run.seed = seed >>> 0;
  Run.rng = new RNG(Run.seed);
  Run.floor = 0;
  Run.node = null;
  Run.gold = 0;
  Run.relics = [];
  Run.stats = { floors:0, cardsBurned:0, ashRestored:0, turns:0, damageDealt:0 };
  // starter deck
  Run.deck = [];
  for (let i = 0; i < 6; i++) Run.deck.push({ id:'strike', upgraded:false });
  for (let i = 0; i < 5; i++) Run.deck.push({ id:'ward', upgraded:false });
  Run.deck.push({ id:'kindle', upgraded:false });
  Run.deck.push({ id:'draw2', upgraded:false });
  Run.deck.push({ id:'ignite', upgraded:false });
  Run.deck.push({ id:'ember', upgraded:false });
  Run.deck.push({ id:'rekindle', upgraded:false });
  Run.deck.push({ id:'sweep', upgraded:false });
  Run.ash = [];
  Run.discard = [];
  Run.draw = [];
  Run.hand = [];
  Run.started = true;
  return Run;
}

export function cloneCard(c) { return { id: c.id, upgraded: c.upgraded }; }
if (typeof window !== 'undefined') window.__Run = Run;