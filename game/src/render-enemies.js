import { Combat } from './combat.js';
import { bossPhase } from './enemies.js';
import { rr } from './render-cards.js';

// Big bright foes: intent pill (red = attack), NEXT intent, status
// pills, HP bar with numbers, Ward shield. Readable at thumbnail.
export function drawEnemies(ctx, state){
  for (const e of Combat.enemies){
    if (e.hp<=0) continue;
    const x=e.renderX, y=e.renderY, boss=e.kind==='boss';
    const flash = Combat.hitFlashes.some(h=>h.enemy===e);
    if (Combat.targeting){
      ctx.beginPath(); ctx.arc(x,y,boss?118:84,0,Math.PI*2);
      ctx.strokeStyle='#fbbf24'; ctx.lineWidth=4; ctx.setLineDash([10,7]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle='rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.ellipse(x,y+(boss?108:78),boss?115:62,13,0,0,Math.PI*2); ctx.fill();
    ctx.save();
    if (flash){ ctx.shadowColor='#fff'; ctx.shadowBlur=26; }
    drawFoe(ctx,e,x,y);
    ctx.restore();
    // name + hp
    const bw = boss?210:150, by = y+(boss?122:96);
    ctx.fillStyle='#fff'; ctx.font='bold 17px system-ui'; ctx.textAlign='center';
    ctx.fillText(e.name, x, by-8);
    ctx.fillStyle='#450a0a'; rr(ctx,x-bw/2,by,bw,16,8); ctx.fill();
    ctx.fillStyle='#ef4444'; rr(ctx,x-bw/2,by,Math.max(14,bw*e.hp/e.maxHp),16,8); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=1; rr(ctx,x-bw/2,by,bw,16,8); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui';
    ctx.fillText(e.hp+' / '+e.maxHp, x, by+13);
    if (e.block>0) pill(ctx, x-bw/2-6, by-2, 'WARD '+e.block, '#1d4ed8', 'right');
    // status pills under hp
    const pills=[];
    if (e.statuses.burning>0) pills.push(['BURNING '+e.statuses.burning,'#c2410c']);
    if (e.statuses.weak>0) pills.push(['WEAK '+e.statuses.weak,'#57534e']);
    if (e.statuses.exposed>0) pills.push(['EXPOSED '+e.statuses.exposed,'#a16207']);
    let px = x - pills.length*52;
    for (const [label,color] of pills){ pill(ctx,px+50,by+22,label,color,'center'); px+=104; }
    // intent + next
    if (e.intent){
      const attack = e.intent.type==='attack';
      const label = (attack?'⚔ ':'')+e.intent.label;
      ctx.font='bold 19px system-ui';
      const tw = ctx.measureText(label).width+34;
      const iy = y-(boss?168:138);
      ctx.fillStyle = attack?'#991b1b':'#292524'; rr(ctx,x-tw/2,iy,tw,34,17); ctx.fill();
      ctx.strokeStyle = attack?'#fca5a5':'#fbbf24'; ctx.lineWidth=2.5; ctx.stroke();
      ctx.fillStyle='#fff'; ctx.fillText(label,x,iy+24);
      if (e.nextIntent){
        const nl='NEXT: '+e.nextIntent.label;
        ctx.font='bold 12px system-ui';
        const nw=ctx.measureText(nl).width+18;
        ctx.fillStyle='rgba(12,5,8,0.85)'; rr(ctx,x-nw/2,iy+36,nw,20,10); ctx.fill();
        ctx.strokeStyle='rgba(251,191,36,0.7)'; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle='#fde68a';
        ctx.fillText(nl, x, iy+50);
      }
    }
    if (boss){
      ctx.fillStyle='#93c5fd'; ctx.font='bold 15px system-ui';
      ctx.fillText('PHASE '+bossPhase(e)+' / 3 — THE COLD HEARTH', x, by+48);
    }
  }
}
export function pill(ctx,x,y,label,color,align='center'){
  ctx.font='bold 12px system-ui';
  const w = ctx.measureText(label).width+20;
  const px = align==='right' ? x-w : x-w/2;
  ctx.fillStyle=color; rr(ctx,px,y,w,22,11); ctx.fill();
  ctx.fillStyle='#fff'; ctx.textAlign='center';
  ctx.fillText(label, px+w/2, y+15);
}
function drawFoe(ctx,e,x,y){
  if (e.kind==='boss') return drawHearth(ctx,x,y);
  const s = e.kind==='elite' ? 1.18 : 1.0;
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const c = e.color || '#991b1b';
  // cloak, bright enough to read against the dark nave
  const g = ctx.createLinearGradient(0,-80,0,80);
  g.addColorStop(0,c); g.addColorStop(1,'#431407');
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(0,-72); ctx.quadraticCurveTo(-58,-16,-46,76);
  ctx.lineTo(46,76); ctx.quadraticCurveTo(58,-16,0,-72); ctx.fill();
  ctx.strokeStyle='rgba(253,230,138,0.55)'; ctx.lineWidth=2.5; ctx.stroke();
  // belt + trim
  ctx.fillStyle='#fbbf24'; ctx.fillRect(-40,34,80,7);
  ctx.fillStyle='rgba(255,255,255,0.16)'; ctx.fillRect(-7,-40,14,74);
  const base = e.base;
  if (base==='curser'){ // witch hat + staff
    ctx.fillStyle='#7c3aed';
    ctx.beginPath(); ctx.moveTo(6,-128); ctx.lineTo(-34,-70); ctx.lineTo(38,-70); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#4c1d95'; ctx.beginPath(); ctx.ellipse(0,-68,44,10,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#c4b5fd'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(52,-84); ctx.lineTo(52,76); ctx.stroke();
    ctx.fillStyle='#fbbf24'; ctx.beginPath(); ctx.arc(52,-94,10,0,Math.PI*2); ctx.fill();
  } else if (base==='brute'){ // horns + pauldrons + axe
    ctx.fillStyle='#e7e5e4';
    for (const dir of [-1,1]){
      ctx.beginPath(); ctx.moveTo(dir*24,-66);
      ctx.quadraticCurveTo(dir*52,-96,dir*40,-112);
      ctx.quadraticCurveTo(dir*30,-88,dir*12,-70); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle='#57534e';
    ctx.beginPath(); ctx.arc(-50,-34,22,0,Math.PI*2); ctx.arc(50,-34,22,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#d6d3d1'; ctx.lineWidth=6;
    ctx.beginPath(); ctx.moveTo(58,70); ctx.lineTo(72,-52); ctx.stroke();
    ctx.fillStyle='#e7e5e4';
    ctx.beginPath(); ctx.moveTo(72,-72); ctx.quadraticCurveTo(104,-52,88,-18);
    ctx.quadraticCurveTo(76,-40,66,-44); ctx.closePath(); ctx.fill();
  } else if (base==='warder'){ // tower shield + helm crest
    ctx.fillStyle='#93c5fd';
    ctx.beginPath(); ctx.moveTo(0,-112); ctx.quadraticCurveTo(16,-84,8,-66); ctx.lineTo(-8,-66);
    ctx.quadraticCurveTo(-16,-84,0,-112); ctx.fill();
    ctx.fillStyle='#1e40af'; rr(ctx,30,-36,44,92,10); ctx.fill();
    ctx.strokeStyle='#bfdbfe'; ctx.lineWidth=3; rr(ctx,30,-36,44,92,10); ctx.stroke();
    ctx.fillStyle='#fbbf24'; ctx.font='bold 26px system-ui'; ctx.textAlign='center';
    ctx.fillText('W',52,22);
  } else if (base==='thief'){ // hood + dagger + coin sack
    ctx.fillStyle='#292524'; ctx.beginPath(); ctx.arc(0,-66,30,Math.PI,0); ctx.fill();
    ctx.strokeStyle='#e7e5e4'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(48,26); ctx.lineTo(78,-16); ctx.stroke();
    ctx.fillStyle='#f59e0b'; ctx.beginPath(); ctx.arc(-52,44,17,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#451a03'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
    ctx.fillText('G',-52,50);
  } else if (base==='emberimp'){ // imp horns + tail flame
    ctx.fillStyle='#fca5a5';
    for (const dir of [-1,1]){
      ctx.beginPath(); ctx.moveTo(dir*18,-72); ctx.lineTo(dir*34,-104); ctx.lineTo(dir*6,-78); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle='#fb923c';
    ctx.beginPath(); ctx.moveTo(58,60); ctx.quadraticCurveTo(86,20,66,-14);
    ctx.quadraticCurveTo(58,22,44,44); ctx.closePath(); ctx.fill();
  } else { // ashling: ember crown
    ctx.fillStyle='#fb923c';
    for (let i=-2;i<=2;i++){
      ctx.beginPath(); ctx.moveTo(i*15-7,-70); ctx.lineTo(i*15,-96-Math.abs(2-Math.abs(i))*8);
      ctx.lineTo(i*15+7,-70); ctx.closePath(); ctx.fill();
    }
  }
  // face: pale mask + glowing eyes (reads at 300px)
  ctx.fillStyle='#f5f0e6';
  ctx.beginPath(); ctx.ellipse(0,-52,21,25,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#111';
  ctx.beginPath(); ctx.arc(-8,-56,4,0,Math.PI*2); ctx.arc(8,-56,4,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fbbf24';
  ctx.beginPath(); ctx.arc(-8,-56,1.8,0,Math.PI*2); ctx.arc(8,-56,1.8,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#44403c'; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(0,-40,8,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  ctx.restore();
}
function drawHearth(ctx,x,y){
  ctx.save(); ctx.translate(x,y);
  const g=ctx.createLinearGradient(0,-150,0,110);
  g.addColorStop(0,'#64748b'); g.addColorStop(1,'#1e293b');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(-105,110); ctx.lineTo(-105,-60);
  ctx.arc(0,-60,105,Math.PI,0); ctx.lineTo(105,110); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#93c5fd'; ctx.lineWidth=3; ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.lineWidth=2;
  for (let i=0;i<7;i++){ ctx.beginPath(); ctx.moveTo(-105,-40+i*24); ctx.lineTo(105,-40+i*24); ctx.stroke(); }
  // firebox + blue flames + grate
  ctx.fillStyle='#020617'; rr(ctx,-62,-34,124,118,10); ctx.fill();
  for (let i=-2;i<=2;i++){
    const fx=i*24;
    const fg=ctx.createLinearGradient(0,80,0,-24);
    fg.addColorStop(0,'#1d4ed8'); fg.addColorStop(1,'#bae6fd');
    ctx.fillStyle=fg;
    ctx.beginPath(); ctx.moveTo(fx-11,80);
    ctx.quadraticCurveTo(fx-14,20,fx,-26-Math.abs(i)*-6);
    ctx.quadraticCurveTo(fx+14,20,fx+11,80); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle='#0f172a'; ctx.lineWidth=6;
  for (let i=-48;i<=48;i+=24){ ctx.beginPath(); ctx.moveTo(i,-34); ctx.lineTo(i,84); ctx.stroke(); }
  const glow=ctx.createRadialGradient(0,24,8,0,24,120);
  glow.addColorStop(0,'rgba(96,165,250,0.4)'); glow.addColorStop(1,'rgba(96,165,250,0)');
  ctx.fillStyle=glow; ctx.fillRect(-120,-90,240,200);
  ctx.restore();
}
