import { initAudio, setMuted, isMuted } from './audio.js';
import { initRun, Run } from './run-state.js';
import { generateMap } from './map-gen.js';
import { startCombat, Combat, playCard, endTurn } from './combat.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { shotScene } from './screenshot-scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed') || '1';

export const state = {
  screen: 'title',
  rng: null,
  map: null,
  currentNode: null,
  combatEnemies: [],
  rewardCards: [],
  message: '',
  overlay: null, // 'map' | 'codex' | 'help' | 'deck'
  event: null,
  lastRelic: null,
  muted: false,
  stats: null,
  grade: '',
  mouseX: 640, mouseY: 360,
  W, H,
};

window.__state = state;
window.__combat = Combat;
window.__playCard = playCard;
window.__endTurn = endTurn;

function boot() {
  initAudio();
  if (shot) {
    initRun(seedParam);
    state.rng = Run.rng;
    state.map = generateMap(Run.rng);
    Run.map = state.map;
    shotScene(shot, state);
    requestAnimationFrame(loop);
    return;
  }
  initRun(seedParam);
  state.rng = Run.rng;
  state.map = generateMap(Run.rng);
  Run.map = state.map;
  state.screen = 'title';
  requestAnimationFrame(loop);
}

function loop() {
  render(ctx, state, W, H);
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (e) => handleKey(e, state));
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX-rect.left)*(W/rect.width);
  const y = (e.clientY-rect.top)*(H/rect.height);
  handleClick(x, y, state);
});
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  state.mouseX = (e.clientX-rect.left)*(W/rect.width);
  state.mouseY = (e.clientY-rect.top)*(H/rect.height);
});

boot();