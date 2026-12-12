import { CARDS, rarityColor } from './cards.js';

export function drawCardsUI(ctx, state) {
  const W = state.W, H = state.H;
  const Combat = window.__combat;
  // energy orbs
  for (let i=0;i<Combat.maxEnergy;i++){
    const x = 70 + i*46;
    const y = H-150;
    ctx.beginPath(); ctx.arc(x,y,18,0,Math.PI*2);
    ctx.fillStyle = i < Combat.energy ? '#fbbf24' : 'rgba(251,191,36,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth=2; ctx.stroke();
  }
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 13px system-ui'; ctx.textAlign='left';
  ctx.fillText('Energy ' + Combat.energy + '/' + Combat.maxEnergy, 60, H-185);

  // Ward
  ctx.fillStyle = '#60a5fa'; ctx.font='bold 30px system-ui'; ctx.textAlign='left';
  ctx.fillText('Ward ' + Combat.playerBlock, 60, H-60);

  // piles
  drawPile(ctx, 1180, H-170, 'DECK=LIFE', Combat.drawPile.length, '#22c55e');
  drawPile(ctx, 1180, H-95, 'DISCARD', Combat.discardPile.length, '#9ca3af');
  drawPile(ctx, 1070, H-95, 'ASH', Combat.ashPile.length, '#ef4444');

  // hand
  const n = Combat.hand.length;
  const cx = W/2;
  const baseY = H-95;
  for (let i=0;i<n;i++){
    const card = Combat.hand[i];
    const def = CARDS[card.id];
    if (!def) continue;
    const angle = (i - (n-1)/2)*0.10;
    const hx = cx + (i - (n-1)/2)*124;
    const hy = baseY - Math.abs(i-(n-1)/2)*12;
    const hover = (Math.hypot(state.mouseX-hx, state.mouseY-hy) < 60);
    const sel = Combat.selectedCard === i;
    const playable = Combat.energy >= (card.upgraded?def.cost:def.cost) && (def.id !== 'ashwisp');
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);
    drawCard(ctx, card, def, 0, 0, sel, hover, playable);
    ctx.restore();
  }
  // end turn button
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(W-150, H-110, 130, 46);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=2; ctx.strokeRect(W-150, H-110, 130, 46);
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
  ctx.fillText('END TURN', W-85, H-82);
}

function drawPile(ctx, x, y, label, count, color) {
  // stack
  for (let i=0;i<3;i++){
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x-28+i*2, y-18-i*2, 56, 24);
  }
  ctx.strokeStyle = color; ctx.lineWidth=2;
  ctx.strokeRect(x-28, y-18, 56, 24);
  ctx.fillStyle = color; ctx.font='bold 11px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x, y-26);
  ctx.fillStyle = '#fff'; ctx.font='bold 16px system-ui';
  ctx.fillText(count, x, y+2);
}

export function drawCard(ctx, card, def, x, y, selected, hover, playable=true) {
  const w = 100, h = 150;
  ctx.save();
  ctx.translate(x, y);
  if (hover) { ctx.translate(0, -14); ctx.scale(1.08,1.08); }
  if (selected) { ctx.translate(0, -10); }
  // frame
  ctx.fillStyle = playable ? '#1c1917' : '#111';
  ctx.fillRect(-w/2, -h/2, w, h);
  const rc = rarityColor(def.rarity);
  ctx.strokeStyle = rc; ctx.lineWidth = selected?3:2;
  ctx.strokeRect(-w/2, -h/2, w, h);
  // art panel
  ctx.fillStyle = '#0f0a0e';
  ctx.fillRect(-w/2+6, -h/2+34, w-12, 46);
  drawGlyph(ctx, def.id, 0, -h/2+57, 24);
  // cost orb
  ctx.beginPath(); ctx.arc(-w/2+16, -h/2+16, 13, 0, Math.PI*2);
  ctx.fillStyle = '#fbbf24'; ctx.fill();
  ctx.fillStyle = '#1c1917'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  ctx.fillText(card.upgraded?def.cost:def.cost, -w/2+16, -h/2+21);
  // name (offset right of cost orb)
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 11px system-ui'; ctx.textAlign='left';
  ctx.fillText(def.name + (card.upgraded?'+':''), -w/2+34, -h/2+28);
  // type line
  ctx.fillStyle = rc; ctx.font='bold 9px system-ui';
  ctx.fillText(def.type.toUpperCase(), 0, -h/2+90);
  // rules text
  ctx.fillStyle = '#d1d5db'; ctx.font='9px system-ui';
  wrapText(ctx, card.upgraded ? def.up : def.text, 0, -h/2+104, w-12, 11);
  if (!playable) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(-w/2, -h/2, w, h);
  }
  ctx.restore();
}

function drawGlyph(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x,y);
  ctx.strokeStyle = '#fbbf24'; ctx.fillStyle = '#f97316'; ctx.lineWidth=2;
  // simple per-card glyphs
  if (id.includes('strike') || id==='twin' || id==='heavy') {
    ctx.beginPath(); ctx.moveTo(-s/2, s/2); ctx.lineTo(s/2, -s/2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s/2); ctx.lineTo(s/2, -s/2); ctx.lineTo(s/2, 0); ctx.stroke();
  } else if (id.includes('ward') || id==='bastion') {
    ctx.beginPath(); ctx.arc(0,0,s/2,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,-s/2); ctx.lineTo(0,s/2); ctx.stroke();
  } else if (id.includes('kindle') || id==='ember' || id==='ashstorm') {
    ctx.beginPath(); ctx.arc(0, s/4, s/3, 0, Math.PI*2); ctx.fill();
  } else if (id.includes('rekindle') || id==='salvage') {
    ctx.beginPath(); ctx.arc(0,0,s/2,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0,0,s/4,0,Math.PI*2); ctx.stroke();
  } else if (id.includes('draw')) {
    ctx.strokeRect(-s/2,-s/3,s,s*2/3);
  } else if (id.includes('sweep') || id.includes('aoe')) {
    ctx.beginPath(); ctx.arc(0,0,s/2,0,Math.PI*2); ctx.stroke();
    for (let a=0;a<6;a++){ const ang=a*Math.PI/3; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(ang)*s/2,Math.sin(ang)*s/2); ctx.stroke(); }
  } else if (id.includes('expose') || id.includes('weaken')) {
    ctx.beginPath(); ctx.moveTo(0,-s/2); ctx.lineTo(s/2,s/2); ctx.lineTo(-s/2,s/2); ctx.closePath(); ctx.stroke();
  } else if (id.includes('ignite')) {
    ctx.beginPath(); ctx.moveTo(0,-s/2); ctx.lineTo(s/3,s/2); ctx.lineTo(-s/3,s/2); ctx.closePath(); ctx.fill();
  } else if (id==='energize') {
    ctx.beginPath(); ctx.moveTo(-s/4,-s/2); ctx.lineTo(s/4,0); ctx.lineTo(-s/4,s/2); ctx.stroke();
  } else if (id==='exhaust' || id==='cinder') {
    ctx.beginPath(); ctx.arc(0,0,s/3,0,Math.PI*2); ctx.fill();
  } else if (id==='ashwisp') {
    ctx.fillStyle='#9ca3af'; ctx.beginPath(); ctx.arc(0,0,s/3,0,Math.PI*2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0,0,s/3,0,Math.PI*2); ctx.stroke();
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = w; yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}