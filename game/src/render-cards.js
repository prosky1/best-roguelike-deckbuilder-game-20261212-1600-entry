import { Combat } from './combat.js';
import { CARDS, cardName, rarityColor } from './cards.js';
import { Run } from './run-state.js';

export function drawCardsUI(ctx, state) {
  const W = state.W, H = state.H;
  // energy orbs
  for (let i=0;i<Combat.maxEnergy;i++){
    const x = 60 + i*44;
    const y = H-120;
    ctx.beginPath(); ctx.arc(x,y,16,0,Math.PI*2);
    ctx.fillStyle = i < Combat.energy ? '#fbbf24' : 'rgba(251,191,36,0.2)';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth=2; ctx.stroke();
  }
  ctx.fillStyle = '#fbbf24'; ctx.font='bold 14px system-ui'; ctx.textAlign='left';
  ctx.fillText('Energy', 60, H-150);

  // Ward
  ctx.fillStyle = '#60a5fa'; ctx.font='bold 28px system-ui'; ctx.textAlign='left';
  ctx.fillText('Ward ' + Combat.playerBlock, 60, H-60);
  // piles
  // draw pile (DECK = LIFE)
  drawPile(ctx, 1180, H-150, 'DECK=LIFE', Combat.drawPile.length, '#22c55e');
  // discard
  drawPile(ctx, 1180, H-80, 'DISCARD', Combat.discardPile.length, '#9ca3af');
  // ash
  drawPile(ctx, 1080, H-80, 'ASH', Combat.ashPile.length, '#ef4444');

  // hand
  const n = Combat.hand.length;
  const cx = W/2;
  const baseY = H-40;
  for (let i=0;i<n;i++){
    const hx = cx + (i - (n-1)/2)*118;
    const hy = baseY - Math.abs(i-(n-1)/2)*10;
    const card = Combat.hand[i];
    const def = CARDS[card.id];
    const sel = Combat.selectedCard === i;
    drawCard(ctx, card, def, hx, hy, sel, 1);
  }
  // end turn button
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(W-140, H-110, 120, 40);
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=2; ctx.strokeRect(W-140, H-110, 120, 40);
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  ctx.fillText('END TURN', W-80, H-85);
}

function drawPile(ctx, x, y, label, count, color) {
  ctx.fillStyle = '#1f2937'; ctx.fillRect(x-30, y-20, 60, 30);
  ctx.strokeStyle = color; ctx.lineWidth=2; ctx.strokeRect(x-30, y-20, 60, 30);
  ctx.fillStyle = color; ctx.font='bold 12px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x, y-26);
  ctx.fillStyle = '#fff'; ctx.font='bold 16px system-ui';
  ctx.fillText(count, x, y+4);
}

export function drawCard(ctx, card, def, x, y, selected, scale) {
  const w = 96, h = 140;
  ctx.save();
  ctx.translate(x, y);
  if (selected) { ctx.translate(0, -12); }
  // card body
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(-w/2, -h/2, w, h);
  const rc = rarityColor(def.rarity);
  ctx.strokeStyle = rc; ctx.lineWidth = selected?3:2;
  ctx.strokeRect(-w/2, -h/2, w, h);
  // cost orb
  ctx.beginPath(); ctx.arc(-w/2+14, -h/2+14, 12, 0, Math.PI*2);
  ctx.fillStyle = '#fbbf24'; ctx.fill();
  ctx.fillStyle = '#1c1917'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  ctx.fillText(def.cost, -w/2+14, -h/2+19);
  // name
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 12px system-ui'; ctx.textAlign='center';
  ctx.fillText(def.name + (card.upgraded?'+':''), 0, -h/2+30);
  // type
  ctx.fillStyle = rc; ctx.font='10px system-ui';
  ctx.fillText(def.type.toUpperCase(), 0, -h/2+46);
  // text
  ctx.fillStyle = '#d1d5db'; ctx.font='10px system-ui';
  wrapText(ctx, card.upgraded ? def.up : def.text, 0, -h/2+62, w-12, 12);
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