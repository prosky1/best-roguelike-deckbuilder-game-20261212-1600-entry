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
    // huge cold hearth
    ctx.fillStyle = '#1a2a3a';
    ctx.fillRect(x-90, y-90, 180, 180);
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth=4; ctx.strokeRect(x-90,y-90,180,180);
    ctx.fillStyle = '#0a0608';
    ctx.fillRect(x-60, y-40, 120, 100);
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath(); ctx.arc(x, y+10, 24, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px system-ui'; ctx.textAlign='center';
    ctx.fillText('COLD HEARTH', x, y-105);
  } else if (t === 'elite_knight') {
    ctx.fillStyle = '#2d1b4e';
    // helm
    ctx.beginPath(); ctx.arc(x, y-20, 28, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(x-30, y+5, 60, 40);
    // shield
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(x+32, y-10, 16, 40);
  } else if (t === 'elite_brute') {
    ctx.fillStyle = '#3f1d1d';
    ctx.fillRect(x-40, y-40, 80, 80);
    // horns
    ctx.beginPath(); ctx.moveTo(x-30,y-40); ctx.lineTo(x-20,y-70); ctx.lineTo(x-10,y-40); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x+30,y-40); ctx.lineTo(x+20,y-70); ctx.lineTo(x+10,y-40); ctx.fill();
  } else if (t === 'curser' || t === 'ashwitch') {
    ctx.fillStyle = '#2a1a3a';
    // hat
    ctx.beginPath(); ctx.moveTo(x, y-60); ctx.lineTo(x-35, y-20); ctx.lineTo(x+35, y-20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(x-25, y-20, 50, 50);
  } else if (t === 'warder') {
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(x-30, y-30, 60, 60);
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth=3;
    ctx.strokeRect(x-30,y-30,60,60);
  } else if (t === 'thief') {
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.moveTo(x, y-40); ctx.lineTo(x-30, y+30); ctx.lineTo(x+30, y+30); ctx.closePath(); ctx.fill();
  } else if (t === 'brute') {
    ctx.fillStyle = '#3a1a1a';
    ctx.fillRect(x-35, y-40, 70, 80);
    // shoulders
    ctx.fillStyle = '#5a2a2a';
    ctx.fillRect(x-45, y-40, 20, 30);
    ctx.fillRect(x+25, y-40, 20, 30);
  } else {
    // ashling/ember imp
    ctx.fillStyle = '#2a1a1a';
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.arc(x-10, y-6, 4, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+10, y-6, 4, 0, Math.PI*2); ctx.fill();
  }
  // eyes for all non-boss
  if (t !== 'boss') {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x-8, y-8, 5, 5);
    ctx.fillRect(x+3, y-8, 5, 5);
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