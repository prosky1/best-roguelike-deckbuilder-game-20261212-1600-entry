import { nodePos } from './input.js';
import { Run } from './run-state.js';

export function drawMap(ctx, state) {
  const W = state.W, H = state.H;
  drawBackdrop(ctx, W, H);
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 30px system-ui'; ctx.textAlign='center';
  ctx.fillText('THE EMBER ROAD', W/2, 40);
  ctx.font = '13px system-ui'; ctx.fillStyle = '#9ca3af';
  ctx.fillText('Seed ' + Run.seed + '  ·  Gold ' + Run.gold + '  ·  Deck ' + Run.deck.length + '  ·  Ash ' + Run.ash.length + '  ·  Relics ' + Run.relics.length, W/2, 62);

  const map = state.map;
  // edges
  for (const e of map.edges) {
    const a = map.nodes.find(n=>n.id===e.from);
    const b = map.nodes.find(n=>n.id===e.to);
    const pa = nodePos(a,map), pb = nodePos(b,map);
    ctx.strokeStyle = (a.visited && b.visited) ? '#f97316' : 'rgba(251,191,36,0.2)';
    ctx.lineWidth = (a.visited && b.visited) ? 3 : 1.5;
    ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
  }
  // nodes
  for (const n of map.nodes) {
    const p = nodePos(n,map);
    const colors = { fight:'#ef4444', elite:'#a855f7', boss:'#fbbf24', rest:'#22c55e', event:'#3b82f6', treasure:'#f59e0b' };
    const c = colors[n.type] || '#888';
    const reachable = isReachable(map, state.currentNode, n.id);
    // pulse
    let r = 20;
    if (reachable) r = 20 + Math.sin(Date.now()/200)*3;
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2);
    ctx.fillStyle = n.visited ? c : (reachable ? c : '#2a2a2a');
    if (!n.visited && !reachable) ctx.fillStyle = '#1f2937';
    ctx.fill();
    ctx.strokeStyle = n === state.currentNode ? '#fff' : (reachable ? '#fbbf24' : 'rgba(255,255,255,0.3)');
    ctx.lineWidth = n === state.currentNode ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui'; ctx.textAlign='center';
    const label = n.type === 'fight' ? 'FIGHT' : n.type === 'elite' ? 'ELITE' : n.type === 'boss' ? 'BOSS' : n.type === 'rest' ? 'REST' : n.type === 'event' ? 'EVENT' : 'LOOT';
    ctx.fillText(label, p.x, p.y+4);
  }
  // legend
  const ly = H-40;
  ctx.font = '11px system-ui'; ctx.textAlign='left';
  const items = [['Fight','#ef4444'],['Elite','#a855f7'],['Boss','#fbbf24'],['Rest','#22c55e'],['Event','#3b82f6'],['Loot','#f59e0b']];
  let lx = 60;
  for (const it of items) {
    ctx.fillStyle = it[1]; ctx.fillRect(lx, ly-10, 10, 10);
    ctx.fillStyle = '#d1d5db'; ctx.fillText(it[0], lx+14, ly);
    lx += 90;
  }
  ctx.fillStyle = '#9ca3af'; ctx.font='12px system-ui'; ctx.textAlign='center';
  ctx.fillText('Click a reachable node. Deck view: bottom-right corner.', W/2, H-14);
}

function isReachable(map, cur, id) {
  if (!cur) return map.nodes.find(n=>n.row===0)?.id === id;
  return map.edges.some(e=>e.from===cur.id && e.to===id);
}

// backdrop helper exported for reuse
export function drawBackdrop(ctx, W, H) {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(0.5,'#1a0f14'); g.addColorStop(1,'#0a0608');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  // arched windows
  for (let i=0;i<4;i++){
    const x = 150 + i*300;
    ctx.fillStyle = 'rgba(251,191,36,0.06)';
    ctx.beginPath();
    ctx.arc(x, 120, 60, Math.PI, 0);
    ctx.rect(x-60, 120, 120, 120);
    ctx.fill();
  }
  // floor band
  ctx.fillStyle = 'rgba(20,10,15,0.6)';
  ctx.fillRect(0, H-120, W, 120);
  // ember particles
  drawEmbers(ctx, W, H);
  // vignette
  const vg = ctx.createRadialGradient(W/2,H/2,200, W/2,H/2,700);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
}

let embers = null;
function drawEmbers(ctx, W, H) {
  if (!embers) {
    embers = [];
    for (let i=0;i<60;i++) embers.push({x:Math.random()*W, y:Math.random()*H, v:0.2+Math.random()*0.6, a:Math.random()*Math.PI*2});
  }
  for (const p of embers) {
    p.y -= p.v;
    p.x += Math.sin(p.a)*0.3;
    p.a += 0.02;
    if (p.y < 0) { p.y = H; p.x = Math.random()*W; }
    ctx.fillStyle = 'rgba(251,146,60,0.6)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI*2); ctx.fill();
  }
}