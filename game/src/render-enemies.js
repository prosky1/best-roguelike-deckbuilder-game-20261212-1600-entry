export function drawEnemies(ctx, state) {
  const Combat = window.__combat;
  for (const e of Combat.enemies) {
    if (e.hp <= 0) continue;
    const x = e.renderX, y = e.renderY;
    const hover = state && Math.hypot(state.mouseX-x, state.mouseY-y) < 80;
    const targeted = Combat.targeting && hover;
    // target highlight
    if (targeted) {
      ctx.beginPath(); ctx.arc(x,y, (e.kind==='boss'?90:62), 0, Math.PI*2);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
      ctx.stroke();
    }
    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(x, y+ (e.kind==='boss'?95:55), e.kind==='boss'?100:45, 12, 0, 0, Math.PI*2); ctx.fill();
    // silhouette by type
    drawSilhouette(ctx, e, x, y);
    // name
    ctx.fillStyle = '#e5e7eb'; ctx.font = 'bold 15px system-ui'; ctx.textAlign='center';
    ctx.fillText(e.name, x, y + (e.kind==='boss'?105:80));
    // hp bar
    const bw = e.kind==='boss'?180:100;
    const by = y + (e.kind==='boss'?115:90);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(x-bw/2, by, bw, 12);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x-bw/2, by, bw*(e.hp/e.maxHp), 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth=1; ctx.strokeRect(x-bw/2, by, bw, 12);
    ctx.fillStyle = '#fff'; ctx.font='bold 11px system-ui';
    ctx.fillText(e.hp+'/'+e.maxHp, x, by+24);
    // block
    if (e.block > 0) {
      ctx.fillStyle = '#60a5fa'; ctx.font='bold 13px system-ui';
      ctx.fillText('Ward ' + e.block, x, y-70);
    }
    // status chips
    let sx = x-50;
    const chipY = y-85;
    if (e.statuses.burning>0){ ctx.fillStyle='#f97316'; ctx.font='bold 11px system-ui'; ctx.fillText('Burn '+e.statuses.burning, sx, chipY); sx+=55; }
    if (e.statuses.weak>0){ ctx.fillStyle='#a3a3a3'; ctx.fillText('Weak '+e.statuses.weak, sx, chipY); sx+=50; }
    if (e.statuses.exposed>0){ ctx.fillStyle='#fbbf24'; ctx.fillText('Exposed '+e.statuses.exposed, sx, chipY); }
    // intent pill
    if (e.intent) {
      const label = e.intent.label;
      ctx.font = 'bold 14px system-ui';
      const tw = ctx.measureText(label).width + 28;
      const ix = x - tw/2, iy = y - 135;
      ctx.fillStyle = 'rgba(10,6,8,0.85)';
      roundRect(ctx, ix, iy, tw, 28, 14);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=2;
      ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.textAlign='center';
      ctx.fillText(label, x, iy+19);
    }
  }
}

function drawSilhouette(ctx, e, x, y) {
  const t = e.type;
  if (t === 'boss') {
    // stone hearth
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(x-100, y-110, 200, 200);
    // arch
    ctx.fillStyle = '#374151';
    ctx.beginPath(); ctx.arc(x, y-110, 100, Math.PI, 0); ctx.fill();
    // brick courses
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth=1;
    for (let i=0;i<8;i++){ ctx.beginPath(); ctx.moveTo(x-100, y-90+i*25); ctx.lineTo(x+100, y-90+i*25); ctx.stroke(); }
    // firebox
    ctx.fillStyle = '#0a0608';
    ctx.fillRect(x-60, y-30, 120, 90);
    // grate bars
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth=4;
    for (let i=-50;i<=50;i+=20){ ctx.beginPath(); ctx.moveTo(x+i, y-30); ctx.lineTo(x+i, y+60); ctx.stroke(); }
    // blue flames
    ctx.fillStyle = 'rgba(96,165,250,0.8)';
    for (let i=-40;i<=40;i+=20){
      ctx.beginPath(); ctx.moveTo(x+i, y+60); ctx.quadraticCurveTo(x+i-8, y+10, x+i, y-20); ctx.quadraticCurveTo(x+i+8, y+10, x+i, y+60); ctx.fill();
    }
    // cold glow
    const g = ctx.createRadialGradient(x, y+10, 10, x, y+10, 90);
    g.addColorStop(0,'rgba(96,165,250,0.35)'); g.addColorStop(1,'rgba(96,165,250,0)');
    ctx.fillStyle = g; ctx.fillRect(x-90,y-80,180,160);
    // phase label
    ctx.fillStyle = '#60a5fa'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
    ctx.fillText('PHASE 1 — THE COLD HEARTH', x, y-165);
    return;
  }
  // common cloak body
  const cloak = (color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y-50);
    ctx.quadraticCurveTo(x-45, y-10, x-35, y+55);
    ctx.lineTo(x+35, y+55);
    ctx.quadraticCurveTo(x+45, y-10, x, y-50);
    ctx.fill();
  };
  if (t === 'elite_knight') {
    cloak('#2d1b4e');
    // helm
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath(); ctx.arc(x, y-55, 24, 0, Math.PI*2); ctx.fill();
    // shield
    ctx.fillStyle = '#6d28d9';
    ctx.fillRect(x+28, y-25, 18, 45);
    ctx.fillStyle = '#a855f7';
    ctx.font='bold 10px system-ui'; ctx.textAlign='center';
    ctx.fillText('H', x+37, y);
  } else if (t === 'elite_brute') {
    cloak('#3f1d1d');
    // horns
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath(); ctx.moveTo(x-28,y-55); ctx.lineTo(x-18,y-85); ctx.lineTo(x-8,y-55); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x+28,y-55); ctx.lineTo(x+18,y-85); ctx.lineTo(x+8,y-55); ctx.fill();
    // shoulders
    ctx.fillStyle = '#5a2a2a';
    ctx.fillRect(x-48, y-45, 18, 28);
    ctx.fillRect(x+30, y-45, 18, 28);
  } else if (t === 'curser') {
    cloak('#2a1a3a');
    // pointed hat
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath(); ctx.moveTo(x, y-95); ctx.lineTo(x-30, y-55); ctx.lineTo(x+30, y-55); ctx.closePath(); ctx.fill();
    // staff
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(x+35, y-60); ctx.lineTo(x+35, y+55); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(x+35, y-65, 6, 0, Math.PI*2); ctx.fill();
  } else if (t === 'warder') {
    cloak('#1e3a5f');
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth=3;
    ctx.strokeRect(x-25,y-40,50,70);
  } else if (t === 'thief') {
    cloak('#3a2a1a');
    // hood
    ctx.fillStyle = '#292524';
    ctx.beginPath(); ctx.arc(x, y-55, 18, 0, Math.PI*2); ctx.fill();
  } else if (t === 'brute') {
    cloak('#3a1a1a');
    // horns
    ctx.fillStyle = '#5a2a2a';
    ctx.beginPath(); ctx.moveTo(x-22,y-55); ctx.lineTo(x-15,y-75); ctx.lineTo(x-8,y-55); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x+22,y-55); ctx.lineTo(x+15,y-75); ctx.lineTo(x+8,y-55); ctx.fill();
    // shoulders
    ctx.fillStyle = '#5a2a2a';
    ctx.fillRect(x-46, y-45, 16, 26);
    ctx.fillRect(x+30, y-45, 16, 26);
  } else {
    cloak('#2a1a1a');
  }
  // eyes glow
  if (t !== 'boss') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(x-8, y-48, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+8, y-48, 3, 0, Math.PI*2); ctx.fill();
    // arms
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x-30, y-10); ctx.lineTo(x-45, y+20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+30, y-10); ctx.lineTo(x+45, y+20); ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r);
  ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r);
  ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}