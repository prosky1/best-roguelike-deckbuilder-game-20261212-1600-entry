import { Combat } from './combat.js';

export function drawEnemies(ctx) {
  for (const e of Combat.enemies) {
    if (e.hp <= 0) continue;
    const x = e.renderX, y = e.renderY;
    // silhouette
    ctx.fillStyle = e.kind === 'boss' ? '#3f1d38' : e.kind === 'elite' ? '#2d1b4e' : '#2a1a1a';
    ctx.beginPath();
    ctx.arc(x, y, e.kind==='boss'?70:46, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = e.kind==='boss'?'#fbbf24': e.kind==='elite'?'#a855f7':'#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();
    // eyes
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x-12, y-8, 6, 6);
    ctx.fillRect(x+6, y-8, 6, 6);
    // name
    ctx.fillStyle = '#e5e7eb'; ctx.font = 'bold 14px system-ui'; ctx.textAlign='center';
    ctx.fillText(e.name, x, y+ (e.kind==='boss'?90:70));
    // hp bar
    const bw = e.kind==='boss'?160:90;
    ctx.fillStyle = '#1f2937'; ctx.fillRect(x-bw/2, y+(e.kind==='boss'?100:80), bw, 10);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x-bw/2, y+(e.kind==='boss'?100:80), bw*(e.hp/e.maxHp), 10);
    ctx.fillStyle = '#fff'; ctx.font='11px system-ui';
    ctx.fillText(e.hp+'/'+e.maxHp, x, y+(e.kind==='boss'?124:95));
    // block
    if (e.block > 0) {
      ctx.fillStyle = '#60a5fa'; ctx.font='bold 13px system-ui';
      ctx.fillText('Ward '+e.block, x, y-60);
    }
    // status chips
    let sx = x-40;
    if (e.statuses.burning>0){ ctx.fillStyle='#f97316'; ctx.fillText('Burn '+e.statuses.burning, sx, y-75); sx+=40; }
    if (e.statuses.weak>0){ ctx.fillStyle='#a3a3a3'; ctx.fillText('Weak '+e.statuses.weak, sx, y-75); }
    if (e.statuses.exposed>0){ ctx.fillStyle='#fbbf24'; ctx.fillText('Exposed '+e.statuses.exposed, sx, y-90); }
    // intent badge above
    if (e.intent) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      const label = e.intent.label;
      const tw = ctx.measureText(label).width + 16;
      ctx.fillRect(x-tw/2, y-130, tw, 26);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth=1.5; ctx.strokeRect(x-tw/2, y-130, tw, 26);
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 13px system-ui'; ctx.textAlign='center';
      ctx.fillText(label, x, y-112);
    }
  }
}