import { CARDS, rarityColor, typeColors, cardFx } from './cards.js';
import { Combat, forecast } from './combat.js';
import { LAYOUT, handX } from './input.js';

export function rr(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
// Hand row: upright cards, energy orb, piles, END TURN + consequence.
export function drawCardsUI(ctx, state){
  const H = state.H;
  // energy orb
  const eg = ctx.createRadialGradient(64,578,6,64,592,40);
  eg.addColorStop(0,'#fde68a'); eg.addColorStop(1,'#b45309');
  ctx.beginPath(); ctx.arc(64,592,36,0,Math.PI*2); ctx.fillStyle=eg; ctx.fill();
  ctx.strokeStyle='#fbbf24'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#451a03'; ctx.font='bold 24px system-ui'; ctx.textAlign='center';
  ctx.fillText(Combat.energy+'/'+Combat.maxEnergy, 64, 592);
  ctx.font='bold 11px system-ui'; ctx.fillText('ENERGY', 64, 610);
  drawPile(ctx, 152, 592, 'DRAW', Combat.drawPile.length, '#22c55e');
  drawPile(ctx, 1136, 492, 'ASH', Combat.ashPile.length, '#ef4444');
  drawPile(ctx, 1216, 492, 'DISCARD', Combat.discardPile.length, '#a8a29e');

  const n = Combat.hand.length;
  for (let i=0;i<n;i++){
    const card = Combat.hand[i], def = CARDS[card.id];
    if (!def) continue;
    const hx = handX(i,n);
    const hover = Math.abs(state.mouseX-hx)<LAYOUT.cardW/2 && Math.abs(state.mouseY-LAYOUT.handY)<LAYOUT.cardH/2;
    const playable = Combat.energy>=def.cost && def.id!=='ashwisp';
    ctx.save(); ctx.translate(hx, LAYOUT.handY + (hover?-16:0) + (Combat.selectedCard===i?-20:0));
    drawCard(ctx, card, def, 0, 0, Combat.selectedCard===i, hover, playable, i);
    ctx.restore();
  }
  // END TURN with computed consequence (winner pattern)
  const f = forecast(), r = LAYOUT.endTurn;
  const danger = f.lethal;
  ctx.fillStyle = danger ? '#991b1b' : '#b45309';
  rr(ctx,r.x,r.y,r.w,r.h,12); ctx.fill();
  ctx.strokeStyle = danger ? '#fca5a5' : '#fbbf24'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#fff7ed'; ctx.font='bold 24px system-ui'; ctx.textAlign='center';
  ctx.fillText('END TURN  [E]', r.x+r.w/2, r.y+32);
  ctx.font='bold 14px system-ui';
  ctx.fillStyle = danger ? '#fecaca' : '#fde68a';
  ctx.fillText(f.totalBurn>0 ? 'ending now burns '+f.totalBurn+' of '+f.life+' life'
                             : 'ending now burns 0 — safe', r.x+r.w/2, r.y+56);
  ctx.fillStyle='#d6d3d1'; ctx.font='12px system-ui';
  ctx.fillText('Click a card · keys 1-8 · intents show NEXT too', 640, H-30);
}
function drawPile(ctx,x,y,label,count,color){
  for (let i=2;i>=0;i--){
    ctx.fillStyle='#292524'; rr(ctx,x-30+i*3,y-42-i*3,60,84,7); ctx.fill();
    ctx.strokeStyle=color; ctx.lineWidth=2; ctx.stroke();
  }
  ctx.fillStyle='#fff'; ctx.font='bold 26px system-ui'; ctx.textAlign='center';
  ctx.fillText(count, x, y+2);
  ctx.fillStyle=color; ctx.font='bold 11px system-ui';
  ctx.fillText(label, x, y-56);
}
// One card face: type-colour gradient, art panel, big number, full
// rules text inside the frame, mechanic tag footer, hotkey.
export function drawCard(ctx, card, def, x, y, selected, hover, playable=true, hotkey=-1){
  const w=LAYOUT.cardW, h=LAYOUT.cardH, col=typeColors(def.type);
  ctx.save(); ctx.translate(x,y);
  if (hover && playable){ ctx.shadowColor='rgba(251,191,36,0.8)'; ctx.shadowBlur=18; }
  const g = ctx.createLinearGradient(0,-h/2,0,h/2);
  g.addColorStop(0,col.top); g.addColorStop(1,col.bottom);
  ctx.fillStyle=g; rr(ctx,-w/2,-h/2,w,h,10); ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle = selected ? '#fde68a' : rarityColor(def.rarity);
  ctx.lineWidth = selected?4:3; rr(ctx,-w/2,-h/2,w,h,10); ctx.stroke();
  // art panel with glyph + big number
  ctx.fillStyle='rgba(0,0,0,0.35)'; rr(ctx,-w/2+7,-h/2+30,w-14,52,7); ctx.fill();
  drawGlyph(ctx, def, -18, -h/2+56, 30);
  ctx.fillStyle='#fff'; ctx.font='bold 30px system-ui'; ctx.textAlign='center';
  const fx=cardFx(card);
  const big = fx.dmg ? String(fx.dmg)+(fx.hits?'x'+fx.hits:'')
    : fx.ward ? String(fx.ward) : fx.rekindle ? 'R'+Math.min(fx.rekindle,9)
    : fx.draw ? 'D'+fx.draw : def.big;
  ctx.fillText(big, 30, -h/2+66);
  // cost orb
  ctx.beginPath(); ctx.arc(-w/2+17,-h/2+17,14,0,Math.PI*2);
  ctx.fillStyle='#fbbf24'; ctx.fill(); ctx.strokeStyle='#92400e'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#451a03'; ctx.font='bold 16px system-ui';
  ctx.fillText(def.cost, -w/2+17, -h/2+23);
  // name
  ctx.fillStyle=col.ink; ctx.textAlign='left';
  ctx.font='bold '+(def.name.length>9?11:13)+'px system-ui';
  ctx.fillText(def.name+(card.upgraded?'+':''), -w/2+36, -h/2+22);
  // type + rarity
  const typeLine=def.type.toUpperCase()+' · '+def.rarity.toUpperCase();
  ctx.font='bold '+(typeLine.length>16?9:10)+'px system-ui';
  ctx.fillStyle=rarityColor(def.rarity); ctx.textAlign='center';
  ctx.fillText(typeLine, 0, -h/2+96);
  // rules text, fully inside frame
  ctx.fillStyle='#fff'; ctx.font='12px system-ui';
  wrap(ctx, card.upgraded?def.up:def.text, 0, -h/2+114, w-16, 14);
  // footer tag + hotkey
  ctx.fillStyle='rgba(0,0,0,0.45)'; rr(ctx,-w/2+5,h/2-24,w-10,19,6); ctx.fill();
  ctx.fillStyle='#fde68a'; ctx.font='bold 10px system-ui';
  ctx.fillText(def.tag, 0, h/2-11);
  if (hotkey>=0){
    ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.font='bold 11px system-ui'; ctx.textAlign='right';
    ctx.fillText('['+(hotkey+1)+']', w/2-7, -h/2+22);
  }
  if (!playable){ ctx.fillStyle='rgba(0,0,0,0.45)'; rr(ctx,-w/2,-h/2,w,h,10); ctx.fill(); }
  ctx.restore();
}
function drawGlyph(ctx, def, x, y, s){
  ctx.save(); ctx.translate(x,y);
  ctx.strokeStyle='#fde68a'; ctx.fillStyle='#fb923c'; ctx.lineWidth=3; ctx.lineCap='round';
  const t = def.type;
  if (t==='attack'){ // crossed blades
    ctx.beginPath(); ctx.moveTo(-s/2,s/2); ctx.lineTo(s/2,-s/2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s/2,s/2); ctx.lineTo(-s/2,-s/2); ctx.stroke();
  } else if (t==='ward'){ // shield
    ctx.beginPath(); ctx.moveTo(0,-s/2); ctx.lineTo(s/2,-s/3); ctx.lineTo(s/2,s/6);
    ctx.quadraticCurveTo(s/2,s/2,0,s/2+4); ctx.quadraticCurveTo(-s/2,s/2,-s/2,s/6);
    ctx.lineTo(-s/2,-s/3); ctx.closePath(); ctx.stroke();
  } else if (t==='kindle'){ // flame
    ctx.beginPath(); ctx.moveTo(0,-s/2);
    ctx.quadraticCurveTo(s/2,0,s/4,s/2); ctx.lineTo(-s/4,s/2);
    ctx.quadraticCurveTo(-s/2,0,0,-s/2); ctx.fill();
  } else if (t==='rekindle'){ // circular arrow
    ctx.beginPath(); ctx.arc(0,0,s/2,0.6,Math.PI*1.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s/2,-s/4); ctx.lineTo(s/2+2,-s/2-4); ctx.lineTo(s/4,-s/2+2); ctx.closePath(); ctx.fill();
  } else if (t==='curse'){ // wisp
    ctx.beginPath(); ctx.arc(0,-2,s/3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(-4,-4,2.5,0,Math.PI*2); ctx.arc(4,-4,2.5,0,Math.PI*2); ctx.fill();
  } else { // skill star
    ctx.beginPath();
    for (let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rad=i%2?s/4:s/2;
      const px=Math.cos(a)*rad, py=Math.sin(a)*rad;
      i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function wrap(ctx, text, x, y, maxW, lh){
  const words = text.split(' '); let line='', yy=y;
  for (const w of words){
    const test = line ? line+' '+w : w;
    if (ctx.measureText(test).width>maxW && line){ ctx.fillText(line,x,yy); line=w; yy+=lh; }
    else line=test;
  }
  if (line) ctx.fillText(line,x,yy);
  return yy;
}
