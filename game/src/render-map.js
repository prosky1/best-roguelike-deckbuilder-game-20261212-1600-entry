import { nodePos } from './input.js';
import { Run } from './run-state.js';

export function drawMap(ctx, state) {
  const W = state.W, H = state.H;
  // background
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a0608'); g.addColorStop(1,'#1a0f14');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 34px system-ui'; ctx.textAlign='center';
  ctx.fillText('THE EMBER ROAD', W/2, 60);
  ctx.font = '14px system-ui'; ctx.fillStyle = '#9ca3af';
  ctx.fillText('Seed ' + Run.seed + '   Gold ' + Run.gold + '   Deck ' + Run.deck.length + '   Ash ' + Run.ash.length, W/2, 88);

  const map = state.map;
  // edges
  ctx.strokeStyle = 'rgba(251,191,36,0.25)'; ctx.lineWidth = 2;
  for (const e of map.edges) {
    const a = map.nodes.find(n=>n.id===e.from);
    const b = map.nodes.find(n=>n.id===e.to);
    const pa = nodePos(a,map), pb = nodePos(b,map);
    ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
  }
  // visited trail brighter
  ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
  for (const e of map.edges) {
    const a = map.nodes.find(n=>n.id===e.from);
    const b = map.nodes.find(n=>n.id===e.to);
    if (a.visited && b.visited) {
      const pa = nodePos(a,map), pb = nodePos(b,map);
      ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
    }
  }
  // nodes
  for (const n of map.nodes) {
    const p = nodePos(n,map);
    const colors = { fight:'#ef4444', elite:'#a855f7', boss:'#fbbf24', rest:'#22c55e', event:'#3b82f6', treasure:'#f59e0b' };
    const c = colors[n.type] || '#888';
    ctx.beginPath(); ctx.arc(p.x,p.y,22,0,Math.PI*2);
    ctx.fillStyle = n.visited ? c : '#2a2a2a';
    ctx.fill();
    ctx.strokeStyle = n === state.currentNode ? '#fff' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = n === state.currentNode ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.textAlign='center';
    const label = n.type.toUpperCase().slice(0,4);
    ctx.fillText(label, p.x, p.y+4);
  }

  // legend
  const lx = 60, ly = H-120;
  ctx.font = '12px system-ui'; ctx.textAlign='left';
  const items = [['fight','#ef4444'],['elite','#a855f7'],['boss','#fbbf24'],['rest','#22c55e'],['event','#3b82f6'],['treasure','#f59e0b']];
  items.forEach((it,i)=>{
    ctx.fillStyle = it[1]; ctx.fillRect(lx + i*150, ly, 12, 12);
    ctx.fillStyle = '#d1d5db'; ctx.fillText(it[0], lx + i*150 + 18, ly+11);
  });
  ctx.fillStyle = '#9ca3af'; ctx.font='13px system-ui'; ctx.textAlign='center';
  ctx.fillText('Click a lit node to advance. Deck view: bottom-right.', W/2, H-30);
}