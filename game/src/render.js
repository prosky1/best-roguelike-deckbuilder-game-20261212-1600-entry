import { state } from './main.js';
import { Run } from './run-state.js';
import { Combat } from './combat.js';
import { drawMap } from './render-map.js';
import { drawEnemies } from './render-enemies.js';
import { drawCardsUI } from './render-cards.js';
import { checkCombatEnd } from './input.js';
import { CARDS } from './cards.js';

// combat.js doesn't export checkEnd? ensure
export function render(ctx, st, W, H) {
  // update animations
  updateAnims();
  if (st.screen === 'title') drawTitle(ctx, st, W, H);
  else if (st.screen === 'map') { drawMap(ctx, st); drawDeckView(ctx, st); drawMute(ctx, st); }
  else if (st.screen === 'combat') { drawCombat(ctx, st, W, H); checkCombatEnd(st); }
  else if (st.screen === 'reward') { drawReward(ctx, st, W, H); }
  else if (st.screen === 'rest') { drawRest(ctx, st, W, H); }
  else if (st.screen === 'event') { drawEvent(ctx, st, W, H); }
  else if (st.screen === 'treasure') { drawTreasure(ctx, st, W, H); }
  else if (st.screen === 'victory') { drawEnd(ctx, st, W, H, true); }
  else if (st.screen === 'defeat') { drawEnd(ctx, st, W, H, false); }
}

function updateAnims() {
  Combat.screenShake *= 0.9;
  for (const d of Combat.damageNumbers) d.t -= 0.02;
  Combat.damageNumbers = Combat.damageNumbers.filter(d=>d.t>0);
  for (const h of Combat.hitFlashes) h.t -= 0.05;
  Combat.hitFlashes = Combat.hitFlashes.filter(h=>h.t>0);
}

function drawTitle(ctx, st, W, H) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#1a0f14');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 72px system-ui'; ctx.textAlign='center';
  ctx.fillText('BURNWARD', W/2, 260);
  ctx.fillStyle = '#f97316'; ctx.font = 'bold 22px system-ui';
  ctx.fillText('Your deck is your life.', W/2, 310);
  ctx.fillStyle = '#d1d5db'; ctx.font = '18px system-ui';
  const lines = [
    'Enemy damage past your Ward BURNS cards off your draw pile into Ash.',
    'Kindle cards burn your own deck for power. Rekindle restores Ash.',
    'Thin decks draw combos fast but die to one big hit.',
  ];
  lines.forEach((l,i)=>ctx.fillText(l, W/2, 380+i*28));
  // start button
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(W/2-140, 480, 280, 60);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=3; ctx.strokeRect(W/2-140, 480, 280, 60);
  ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 24px system-ui';
  ctx.fillText('ENTER THE CATHEDRAL', W/2, 518);
  ctx.fillStyle = '#9ca3af'; ctx.font='14px system-ui';
  ctx.fillText('Seed ' + Run.seed + '   (add ?seed= to URL)', W/2, 580);
  drawMute(ctx, st);
}

function drawCombat(ctx, st, W, H) {
  // shake
  ctx.save();
  const sh = Combat.screenShake;
  if (sh > 0.5) ctx.translate((Math.random()-0.5)*sh, (Math.random()-0.5)*sh);
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#140a0e');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  // title
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 20px system-ui'; ctx.textAlign='left';
  ctx.fillText('COMBAT', 20, 30);
  ctx.fillStyle = '#9ca3af'; ctx.font='14px system-ui';
  ctx.fillText('Turn ' + Combat.turn, 20, 52);
  drawEnemies(ctx);
  drawCardsUI(ctx, st);
  // damage numbers
  for (const d of Combat.damageNumbers) {
    ctx.globalAlpha = Math.max(0,d.t);
    ctx.fillStyle = d.color; ctx.font='bold 28px system-ui'; ctx.textAlign='center';
    ctx.fillText(d.val, d.x, d.y - (1-d.t)*40);
  }
  ctx.globalAlpha = 1;
  // player status
  if (Combat.playerStatuses.burning>0) {
    ctx.fillStyle='#f97316'; ctx.font='bold 14px system-ui'; ctx.textAlign='left';
    ctx.fillText('Burning '+Combat.playerStatuses.burning, 60, H-170);
  }
  if (Combat.playerStatuses.exposed>0) {
    ctx.fillStyle='#fbbf24'; ctx.fillText('Exposed '+Combat.playerStatuses.exposed, 160, H-170);
  }
  if (Combat.playerStatuses.weak>0) {
    ctx.fillStyle='#a3a3a3'; ctx.fillText('Weak '+Combat.playerStatuses.weak, 260, H-170);
  }
  drawMute(ctx, st);
  if (st.deckViewOpen) drawDeckView(ctx, st);
  ctx.restore();
}

function drawReward(ctx, st, W, H) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#1a0f14');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('CHOOSE YOUR CARD', W/2, 120);
  for (let i=0;i<3;i++){
    const cx = 360 + i*200, cy = 300;
    const id = st.rewardCards[i];
    if (!id) continue;
    const def = CARDS[id];
    // draw card bigger
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1.4,1.4);
    // reuse drawCard by importing? inline simple
    ctx.fillStyle='#1c1917'; ctx.fillRect(-48,-70,96,140);
    ctx.strokeStyle='#fbbf24'; ctx.lineWidth=2; ctx.strokeRect(-48,-70,96,140);
    ctx.fillStyle='#fef3c7'; ctx.font='bold 12px system-ui'; ctx.textAlign='center';
    ctx.fillText(def.name,0,-40);
    ctx.fillStyle='#d1d5db'; ctx.font='10px system-ui';
    ctx.fillText(def.text,0,0);
    ctx.restore();
  }
  // skip
  ctx.fillStyle = '#374151'; ctx.fillRect(W/2-100, 500, 200, 40);
  ctx.strokeStyle='#9ca3af'; ctx.lineWidth=2; ctx.strokeRect(W/2-100, 500, 200, 40);
  ctx.fillStyle='#e5e7eb'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  ctx.fillText('SKIP FOR GOLD', W/2, 526);
  drawMute(ctx, st);
}

function drawRest(ctx, st, W, H) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#1a0f14');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#22c55e'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('REST SITE', W/2, 140);
  ctx.fillStyle = '#d1d5db'; ctx.font='18px system-ui';
  ctx.fillText('Rekindle: shuffle all Ash back into your deck.', W/2, 220);
  ctx.fillText('Or upgrade one card.', W/2, 250);
  // buttons
  ctx.fillStyle = '#14532d'; ctx.fillRect(420, 360, 200, 70);
  ctx.strokeStyle='#22c55e'; ctx.lineWidth=2; ctx.strokeRect(420,360,200,70);
  ctx.fillStyle='#dcfce7'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText('REKINDLE', 520, 400);
  ctx.fillStyle = '#1e3a8a'; ctx.fillRect(660, 360, 200, 70);
  ctx.strokeStyle='#3b82f6'; ctx.lineWidth=2; ctx.strokeRect(660,360,200,70);
  ctx.fillStyle='#dbeafe'; ctx.fillText('UPGRADE', 760, 400);
  drawMute(ctx, st);
}

function drawEvent(ctx, st, W, H) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#1a0f14');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#3b82f6'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('EVENT', W/2, 140);
  ctx.fillStyle = '#d1d5db'; ctx.font='18px system-ui';
  ctx.fillText('A cinder merchant offers a trade.', W/2, 220);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(360, 400, 260, 70);
  ctx.strokeStyle='#f97316'; ctx.lineWidth=2; ctx.strokeRect(360,400,260,70);
  ctx.fillStyle='#fef3c7'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
  ctx.fillText('+20 Gold, burn 1 card', 490, 440);
  ctx.fillStyle = '#1e3a8a'; ctx.fillRect(660, 400, 260, 70);
  ctx.strokeStyle='#3b82f6'; ctx.lineWidth=2; ctx.strokeRect(660,400,260,70);
  ctx.fillStyle='#dbeafe'; ctx.fillText('Gain a Ward card', 790, 440);
  drawMute(ctx, st);
}

function drawTreasure(ctx, st, W, H) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#1a0f14');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#f59e0b'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('TREASURE', W/2, 140);
  ctx.fillStyle = '#d1d5db'; ctx.font='18px system-ui';
  ctx.fillText('You found a relic. (Click to continue)', W/2, 240);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 20px system-ui';
  ctx.fillText(Run.relics[Run.relics.length-1] || '', W/2, 300);
  drawMute(ctx, st);
}

function drawEnd(ctx, st, W, H, win) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0, win?'#0a1a08':'#1a0808'); g.addColorStop(1,'#0a0608');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = win?'#22c55e':'#ef4444'; ctx.font='bold 60px system-ui'; ctx.textAlign='center';
  ctx.fillText(win?'VICTORY':'DEFEAT', W/2, 200);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 36px system-ui';
  ctx.fillText('Grade: ' + st.grade, W/2, 280);
  ctx.fillStyle = '#d1d5db'; ctx.font='20px system-ui';
  const s = Run.stats;
  ctx.fillText('Floors cleared: ' + s.floors, W/2, 340);
  ctx.fillText('Cards burned: ' + s.cardsBurned, W/2, 370);
  ctx.fillText('Ash restored: ' + s.ashRestored, W/2, 400);
  ctx.fillText('Turns: ' + s.turns, W/2, 430);
  ctx.fillText('Seed: ' + Run.seed, W/2, 460);
  // restart
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(W/2-120, 520, 240, 50);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=3; ctx.strokeRect(W/2-120, 520, 240, 50);
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 20px system-ui';
  ctx.fillText('RESTART', W/2, 552);
  drawMute(ctx, st);
}

function drawDeckView(ctx, st) {
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(100, 80, 1080, 560);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=2; ctx.strokeRect(100,80,1080,560);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 24px system-ui'; ctx.textAlign='center';
  ctx.fillText('DECK (' + Run.deck.length + ')  ASH (' + Run.ash.length + ')', 640, 115);
  // list deck
  ctx.fillStyle = '#d1d5db'; ctx.font='14px system-ui'; ctx.textAlign='left';
  let x = 130, y = 150;
  for (const c of Run.deck) {
    ctx.fillText(c.id + (c.upgraded?'+':''), x, y);
    y += 18;
    if (y > 600) { x += 180; y = 150; }
  }
  ctx.fillStyle = '#9ca3af'; ctx.font='12px system-ui'; ctx.textAlign='center';
  ctx.fillText('Click anywhere to close', 640, 620);
}

function drawMute(ctx, st) {
  ctx.fillStyle = st.muted ? '#ef4444' : '#22c55e';
  ctx.font = 'bold 14px system-ui'; ctx.textAlign='right';
  ctx.fillText(st.muted ? 'MUTED (M)' : 'SOUND (M)', 1260, 24);
}