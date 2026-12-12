import { state } from './main.js';
import { Run } from './run-state.js';
import { Combat } from './combat.js';
import { drawMap, drawBackdrop } from './render-map.js';
import { drawEnemies } from './render-enemies.js';
import { drawCardsUI, drawCard } from './render-cards.js';
import { checkCombatEnd } from './input.js';
import { CARDS } from './cards.js';

export function render(ctx, st, W, H) {
  updateAnims();
  if (st.screen === 'title') drawTitle(ctx, st, W, H);
  else if (st.screen === 'map') { drawMap(ctx, st); drawMute(ctx, st); }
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
  for (const d of Combat.damageNumbers) d.t -= 0.012;
  Combat.damageNumbers = Combat.damageNumbers.filter(d=>d.t>0);
  for (const h of Combat.hitFlashes) h.t -= 0.05;
  Combat.hitFlashes = Combat.hitFlashes.filter(h=>h.t>0);
}

function drawTitle(ctx, st, W, H) {
  drawBackdrop(ctx, W, H);
  // keeper + hearth art
  drawKeeper(ctx, 260, H-120, 1.4);
  drawHearth(ctx, W-260, H/2, 1.2);
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 84px system-ui'; ctx.textAlign='center';
  ctx.fillText('BURNWARD', W/2, 200);
  ctx.fillStyle = '#f97316'; ctx.font = 'bold 24px system-ui';
  ctx.fillText('Your deck is your life.', W/2, 245);
  ctx.fillStyle = '#d1d5db'; ctx.font = '18px system-ui';
  const lines = [
    'Enemy damage past your Ward BURNS cards off your draw pile into Ash.',
    'Kindle cards burn your own deck for power. Rekindle restores Ash.',
    'Thin decks draw combos fast but die to one big hit.',
  ];
  lines.forEach((l,i)=>ctx.fillText(l, W/2, 320+i*26));
  // one-rule diagram
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 14px system-ui';
  ctx.fillText('Damage -> Ward -> burn deck -> Ash -> Rekindle', W/2, 410);
  // start button
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(W/2-150, 470, 300, 62);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=3; ctx.strokeRect(W/2-150, 470, 300, 62);
  ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 24px system-ui';
  ctx.fillText('ENTER THE CATHEDRAL', W/2, 508);
  ctx.fillStyle = '#9ca3af'; ctx.font='13px system-ui';
  ctx.fillText('Seed ' + Run.seed + '   ·   Keys 1-8, Space/E end turn, M mute, Esc cancel', W/2, 580);
  drawMute(ctx, st);
}

function drawCombat(ctx, st, W, H) {
  ctx.save();
  const sh = Combat.screenShake;
  if (sh > 0.5) ctx.translate((Math.random()-0.5)*sh, (Math.random()-0.5)*sh);
  drawBackdrop(ctx, W, H);
  // top bar
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0,0,W,44);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 16px system-ui'; ctx.textAlign='left';
  ctx.fillText('Floor ' + (Run.stats.floors+1), 20, 28);
  ctx.fillStyle = '#f59e0b'; ctx.fillText('Gold ' + Run.gold, 150, 28);
  ctx.fillStyle = '#9ca3af'; ctx.fillText('Seed ' + Run.seed, 280, 28);
  ctx.fillStyle = '#fbbf24'; ctx.fillText('Turn ' + Combat.turn, 400, 28);
  // relics row
  const relicName = { ward_charm:'Wardstone', ember_core:'Ember Idol', ash_return:'Ash Return' };
  let rx = 470;
  for (const r of Run.relics) {
    const nm = relicName[r] || r;
    ctx.font='bold 10px system-ui';
    const rw = Math.max(60, ctx.measureText(nm).width + 16);
    ctx.fillStyle = '#7c3aed'; ctx.fillRect(rx, 8, rw, 28);
    ctx.fillStyle = '#fff'; ctx.font='bold 10px system-ui'; ctx.textAlign='center';
    ctx.fillText(nm, rx+rw/2, 27);
    rx += rw + 6;
  }
  // Turn moved into top bar above


  // player keeper
  drawKeeper(ctx, 150, H-230, 1.0);
  // Ward ring
  ctx.beginPath(); ctx.arc(150, H-260, 46, 0, Math.PI*2);
  ctx.strokeStyle = 'rgba(96,165,250,0.6)'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle = '#60a5fa'; ctx.font='bold 12px system-ui'; ctx.textAlign='center';
  ctx.fillText('WARD ' + Combat.playerBlock, 150, H-205);

  // enemies
  drawEnemies(ctx, st);
  // cards UI
  drawCardsUI(ctx, st);

  // damage numbers
  for (const d of Combat.damageNumbers) {
    ctx.globalAlpha = Math.max(0,d.t);
    ctx.fillStyle = d.color; ctx.font='bold 30px system-ui'; ctx.textAlign='center';
    ctx.fillText(d.val, d.x, d.y - (1-d.t)*50);
  }
  ctx.globalAlpha = 1;

  // player status
  let sx = 60;
  if (Combat.playerStatuses.burning>0){ ctx.fillStyle='#f97316'; ctx.font='bold 13px system-ui'; ctx.textAlign='left'; ctx.fillText('Burning '+Combat.playerStatuses.burning, sx, H-200); sx+=90; }
  if (Combat.playerStatuses.exposed>0){ ctx.fillStyle='#fbbf24'; ctx.fillText('Exposed '+Combat.playerStatuses.exposed, sx, H-200); sx+=90; }
  if (Combat.playerStatuses.weak>0){ ctx.fillStyle='#a3a3a3'; ctx.fillText('Weak '+Combat.playerStatuses.weak, sx, H-200); }

  drawMute(ctx, st);
  if (st.deckViewOpen) drawDeckView(ctx, st);
  ctx.restore();
}

function drawKeeper(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 48, 38, 10, 0, 0, Math.PI*2); ctx.fill();
  // cloak body (tapered)
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(0,-70);
  ctx.quadraticCurveTo(-42,-10,-34,50);
  ctx.lineTo(34,50);
  ctx.quadraticCurveTo(42,-10,0,-70);
  ctx.fill();
  // shoulders
  ctx.fillStyle = '#292524';
  ctx.fillRect(-40,-45,18,22);
  ctx.fillRect(22,-45,18,22);
  // hood
  ctx.fillStyle = '#0a0608';
  ctx.beginPath(); ctx.arc(0,-72,26,0,Math.PI*2); ctx.fill();
  // face shadow
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(0,-70,16,18,0,0,Math.PI*2); ctx.fill();
  // lantern in hand
  const lg = ctx.createRadialGradient(34,-18,2,34,-18,28);
  lg.addColorStop(0,'rgba(251,191,36,0.45)'); lg.addColorStop(1,'rgba(251,191,36,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(34,-18,28,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(34,-18,11,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth=2; ctx.stroke();
  ctx.restore();
}

function drawHearth(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.fillStyle = '#1a2a3a';
  ctx.fillRect(-80,-90,160,180);
  ctx.strokeStyle = '#60a5fa'; ctx.lineWidth=4; ctx.strokeRect(-80,-90,160,180);
  ctx.fillStyle = '#0a0608';
  ctx.fillRect(-50,-40,100,90);
  ctx.fillStyle = '#60a5fa';
  ctx.beginPath(); ctx.arc(0,5,28,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function drawReward(ctx, st, W, H) {
  drawBackdrop(ctx, W, H);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 34px system-ui'; ctx.textAlign='center';
  ctx.fillText('CHOOSE YOUR CARD', W/2, 80);
  ctx.fillStyle = '#9ca3af'; ctx.font='15px system-ui';
  ctx.fillText('Gold ' + Run.gold + '  ·  Deck ' + Run.deck.length, W/2, 110);
  for (let i=0;i<3;i++){
    const cx = 360 + i*200, cy = 300;
    const id = st.rewardCards[i];
    if (!id) continue;
    const def = CARDS[id];
    const cardObj = { id, upgraded:false };
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1.5,1.5);
    drawCard(ctx, cardObj, def, 0, 0, false, false, true);
    ctx.restore();
  }
  // skip
  ctx.fillStyle = '#374151'; ctx.fillRect(W/2-100, 520, 200, 44);
  ctx.strokeStyle='#9ca3af'; ctx.lineWidth=2; ctx.strokeRect(W/2-100, 520, 200, 44);
  ctx.fillStyle='#e5e7eb'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  ctx.fillText('SKIP FOR GOLD', W/2, 548);
  drawMute(ctx, st);
}

function drawRest(ctx, st, W, H) {
  drawBackdrop(ctx, W, H);
  ctx.fillStyle = '#22c55e'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('REST SITE', W/2, 120);
  ctx.fillStyle = '#d1d5db'; ctx.font='18px system-ui';
  ctx.fillText('Rekindle: shuffle all Ash back into your deck.', W/2, 200);
  ctx.fillText('Or upgrade one card.', W/2, 230);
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
  drawBackdrop(ctx, W, H);
  ctx.fillStyle = '#3b82f6'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('EVENT', W/2, 120);
  ctx.fillStyle = '#d1d5db'; ctx.font='18px system-ui';
  ctx.fillText('A cinder merchant offers a trade.', W/2, 200);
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
  drawBackdrop(ctx, W, H);
  ctx.fillStyle = '#f59e0b'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
  ctx.fillText('TREASURE', W/2, 120);
  ctx.fillStyle = '#d1d5db'; ctx.font='18px system-ui';
  ctx.fillText('You found a relic. Click to continue.', W/2, 220);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 24px system-ui';
  ctx.fillText(Run.relics[Run.relics.length-1] || '', W/2, 280);
  drawMute(ctx, st);
}

function drawEnd(ctx, st, W, H, win) {
  drawBackdrop(ctx, W, H);
  ctx.fillStyle = win?'#22c55e':'#ef4444'; ctx.font='bold 60px system-ui'; ctx.textAlign='center';
  ctx.fillText(win?'VICTORY':'DEFEAT', W/2, 180);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 36px system-ui';
  ctx.fillText('Grade: ' + st.grade, W/2, 260);
  ctx.fillStyle = '#d1d5db'; ctx.font='20px system-ui';
  const s = Run.stats;
  ctx.fillText('Floors cleared: ' + s.floors, W/2, 320);
  ctx.fillText('Cards burned: ' + s.cardsBurned, W/2, 350);
  ctx.fillText('Ash restored: ' + s.ashRestored, W/2, 380);
  ctx.fillText('Turns: ' + s.turns, W/2, 410);
  ctx.fillText('Seed: ' + Run.seed, W/2, 440);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(W/2-120, 500, 240, 50);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=3; ctx.strokeRect(W/2-120, 500, 240, 50);
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 20px system-ui';
  ctx.fillText('RESTART', W/2, 532);
  drawMute(ctx, st);
}

function drawDeckView(ctx, st) {
  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(100, 80, 1080, 560);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=2; ctx.strokeRect(100,80,1080,560);
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 22px system-ui'; ctx.textAlign='center';
  ctx.fillText('DECK (' + Run.deck.length + ')   ASH (' + Run.ash.length + ')   DISCARD', 640, 115);
  ctx.fillStyle = '#d1d5db'; ctx.font='13px system-ui'; ctx.textAlign='left';
  let x = 130, y = 150;
  for (const c of Run.deck) {
    ctx.fillText(c.id + (c.upgraded?'+':''), x, y);
    y += 18;
    if (y > 600) { x += 160; y = 150; }
  }
  ctx.fillStyle = '#9ca3af'; ctx.font='12px system-ui'; ctx.textAlign='center';
  ctx.fillText('Click anywhere to close', 640, 620);
}

function drawMute(ctx, st) {
  ctx.fillStyle = st.muted ? '#ef4444' : '#22c55e';
  ctx.font = 'bold 13px system-ui'; ctx.textAlign='right';
  ctx.fillText(st.muted ? 'MUTED (M)' : 'SOUND (M)', 1260, 24);
}