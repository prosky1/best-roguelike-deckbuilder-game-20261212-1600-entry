import { nodePos } from './input.js';
import { Run } from './run-state.js';
import { ACT_NAMES } from './map-gen.js';
import { rr } from './render-cards.js';

export const NODE_STYLE = {
  fight:{ color:'#dc2626', label:'FIGHT', icon:'⚔' },
  elite:{ color:'#9333ea', label:'ELITE', icon:'☠' },
  boss:{ color:'#f59e0b', label:'BOSS',  icon:'♛' },
  rest:{ color:'#16a34a', label:'REST',  icon:'☾' },
  event:{ color:'#2563eb', label:'EVENT',icon:'?' },
  treasure:{ color:'#d97706', label:'LOOT', icon:'◆' },
};
export function drawMap(ctx, state){
  const W=state.W, H=state.H;
  drawBackdrop(ctx,W,H);
  ctx.fillStyle='#fbbf24'; ctx.font='bold 32px system-ui'; ctx.textAlign='center';
  ctx.fillText('THE EMBER ROAD — 12 FLOORS, 3 ACTS', W/2, 86);
  ctx.font='14px system-ui'; ctx.fillStyle='#e7e5e4';
  ctx.fillText('Deck = life: '+Run.deck.length+' cards · Ash '+Run.ash.length+
    ' · Gold '+Run.gold+' · Relics '+Run.relics.length+' · Seed '+Run.seed, W/2, 110);
  // act bands
  for (let act=0;act<3;act++){
    const topRow = act*4+3, botRow = act*4;
    const yTop = 648-topRow*46-34, yBot = 648-botRow*46+34;
    ctx.fillStyle = act%2 ? 'rgba(124,45,18,0.16)' : 'rgba(30,41,59,0.35)';
    ctx.fillRect(300,yTop,680,yBot-yTop);
    ctx.fillStyle='#fde68a'; ctx.font='bold 13px system-ui'; ctx.textAlign='left';
    ctx.fillText('ACT '+(act+1)+' · '+ACT_NAMES[act].toUpperCase(), 312, yTop+18);
  }
  const map = state.map;
  for (const e of map.edges){
    const a=map.nodes.find(n=>n.id===e.from), b=map.nodes.find(n=>n.id===e.to);
    const pa=nodePos(a,map), pb=nodePos(b,map);
    const walked = a.visited && b.visited;
    ctx.strokeStyle = walked?'#fbbf24':'rgba(251,191,36,0.4)';
    ctx.lineWidth = walked?4:2;
    ctx.setLineDash(walked?[]:[5,5]);
    ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const n of map.nodes){
    const p=nodePos(n,map), st=NODE_STYLE[n.type];
    const reachable = state.currentNode
      ? map.edges.some(e=>e.from===state.currentNode.id && e.to===n.id)
      : n.row===0;
    const r = (n.type==='boss'?27:22) + (reachable?Math.sin(Date.now()/220)*2.5:0);
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2);
    ctx.fillStyle = (n.visited||reachable) ? st.color : '#3f3f46';
    ctx.fill();
    ctx.strokeStyle = n===state.currentNode?'#fff':reachable?'#fde68a':'rgba(255,255,255,0.35)';
    ctx.lineWidth = n===state.currentNode||reachable?3.5:1.5; ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
    ctx.fillText(st.icon, p.x, p.y+1);
    ctx.font='bold 9px system-ui';
    ctx.fillText(st.label, p.x, p.y+13);
    ctx.fillStyle='#d6d3d1'; ctx.font='10px system-ui'; ctx.textAlign='right';
    if (n.col===0) ctx.fillText('F'+(n.row+1), 292, p.y+4);
  }
  // legend + instruction
  let lx=90; const ly=H-34;
  ctx.textAlign='left';
  for (const [type,st] of Object.entries(NODE_STYLE)){
    ctx.fillStyle=st.color; rr(ctx,lx,ly-13,30,20,6); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 11px system-ui';
    ctx.fillText(st.icon+' '+st.label, lx+36, ly+2);
    lx+=150;
  }
  ctx.fillStyle='#fde68a'; ctx.font='bold 13px system-ui'; ctx.textAlign='center';
  ctx.fillText('Click a glowing node to advance. Rest before the boss is guaranteed.', W/2, H-10);
}
// Cathedral nave: gradient, glowing arched windows, floor perspective,
// ember particles, vignette. Brighter than the old near-black scene.
export function drawBackdrop(ctx,W,H){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#2a1220'); g.addColorStop(0.55,'#1c0f16'); g.addColorStop(1,'#120709');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for (let i=0;i<5;i++){
    const x=140+i*250;
    const wg=ctx.createLinearGradient(0,60,0,330);
    wg.addColorStop(0,'rgba(251,191,36,0.30)'); wg.addColorStop(1,'rgba(194,65,12,0.08)');
    ctx.fillStyle=wg;
    ctx.beginPath(); ctx.arc(x,150,62,Math.PI,0); ctx.rect(x-62,150,124,180); ctx.fill();
    ctx.strokeStyle='rgba(251,191,36,0.35)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x,88); ctx.lineTo(x,330); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x-62,220); ctx.lineTo(x+62,220); ctx.stroke();
  }
  // floor with perspective boards
  ctx.fillStyle='rgba(69,26,3,0.55)';
  ctx.beginPath(); ctx.moveTo(0,470); ctx.lineTo(W,470); ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(251,146,60,0.20)'; ctx.lineWidth=2;
  for (let i=0;i<=10;i++){
    ctx.beginPath(); ctx.moveTo(i*128,470); ctx.lineTo(640+(i*128-640)*1.7,H); ctx.stroke();
  }
  for (let i=0;i<4;i++){
    const y=500+i*58;
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
  }
  drawEmbers(ctx,W,H);
  const vg=ctx.createRadialGradient(W/2,H/2,260,W/2,H/2,760);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.45)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
}
let embers=null;
function drawEmbers(ctx,W,H){
  if (!embers){ embers=[];
    for (let i=0;i<70;i++) embers.push({x:Math.random()*W,y:Math.random()*H,v:0.25+Math.random()*0.7,a:Math.random()*6.28});
  }
  for (const p of embers){
    p.y-=p.v; p.x+=Math.sin(p.a)*0.35; p.a+=0.02;
    if (p.y<0){ p.y=H; p.x=Math.random()*W; }
    ctx.fillStyle='rgba(251,146,60,0.75)';
    ctx.beginPath(); ctx.arc(p.x,p.y,1.8,0,Math.PI*2); ctx.fill();
  }
}
