import { Run } from './run-state.js';
import { Combat, forecast, lifeTotal } from './combat.js';
import { drawMap, drawBackdrop, NODE_STYLE } from './render-map.js';
import { drawEnemies, pill } from './render-enemies.js';
import { drawCardsUI, drawCard, rr, wrap } from './render-cards.js';
import { checkCombatEnd, LAYOUT } from './input.js';
import { CARDS, CARD_COUNT, CARD_FORMS, cardName } from './cards.js';
import { FOE_COUNT } from './enemies.js';
import { RELIC_COUNT, relicName, relicDesc } from './relics.js';
import { EVENT_COUNT } from './events.js';
import { FLOORS, actOf, ACT_NAMES, availableNext } from './map-gen.js';

export const CONTENT_STRIP =
  CARD_COUNT+' CARDS · '+CARD_FORMS+' FORMS · '+RELIC_COUNT+' RELICS · '+
  FOE_COUNT+' FOES · '+EVENT_COUNT+' EVENTS · '+FLOORS+' FLOORS · 3 ACTS · 3-PHASE BOSS';

export function render(ctx, st, W, H){
  updateAnims();
  if (st.screen==='title') drawTitle(ctx,st,W,H);
  else if (st.screen==='map') drawMap(ctx,st);
  else if (st.screen==='combat'){ drawCombat(ctx,st,W,H); checkCombatEnd(st); }
  else if (st.screen==='reward') drawReward(ctx,st,W,H);
  else if (st.screen==='rest') drawChoice(ctx,st,W,H,'REST SITE','#22c55e',
    'The lantern is low. Ash remembers every card it took.',
    'REKINDLE: all '+Run.ash.length+' Ash back to deck','UPGRADE a random card');
  else if (st.screen==='event' && st.event) drawChoice(ctx,st,W,H,
    st.event.name.toUpperCase(),'#60a5fa',st.event.text,st.event.a.label,st.event.b.label);
  else if (st.screen==='treasure') drawTreasure(ctx,st,W,H);
  else if (st.screen==='victory') drawEnd(ctx,st,W,H,true);
  else if (st.screen==='defeat') drawEnd(ctx,st,W,H,false);
  drawHUD(ctx,st,W);
  if (st.overlay) drawOverlay(ctx,st,W,H);
}
function updateAnims(){
  Combat.screenShake*=0.9;
  for (const d of Combat.damageNumbers) d.t-=0.011;
  Combat.damageNumbers=Combat.damageNumbers.filter(d=>d.t>0);
  for (const h of Combat.hitFlashes) h.t-=0.05;
  Combat.hitFlashes=Combat.hitFlashes.filter(h=>h.t>0);
}
// Dense winner-style HUD on every screen.
function drawHUD(ctx,st,W){
  ctx.fillStyle='rgba(12,5,8,0.92)'; ctx.fillRect(0,0,W,42);
  ctx.strokeStyle='rgba(251,191,36,0.5)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(0,42); ctx.lineTo(W,42); ctx.stroke();
  ctx.textAlign='left'; ctx.fillStyle='#fbbf24'; ctx.font='bold 21px system-ui';
  ctx.fillText('🔥 BURNWARD',16,29);
  const floor = Math.min(FLOORS,(st.currentNode?st.currentNode.row:0)+1);
  const life = st.screen==='combat' ? lifeTotal() : Run.deck.length;
  ctx.font='bold 16px system-ui';
  ctx.fillStyle='#fca5a5'; ctx.fillText('♥ LIFE '+life,216,29);
  ctx.fillStyle='#fcd34d'; ctx.fillText('● '+Run.gold+' gold',330,29);
  ctx.fillStyle='#93c5fd';
  ctx.fillText('Floor '+floor+'/'+FLOORS+' · Act '+actOf(floor),452,29);
  ctx.fillStyle='#e7e5e4';
  ctx.fillText('Deck '+life+' · Ash '+(st.screen==='combat'?Combat.ashPile.length:Run.ash.length)+' · Relics '+Run.relics.length,640,29);
  ctx.fillStyle=st.muted?'#ef4444':'#4ade80'; ctx.font='bold 12px system-ui';
  ctx.fillText(st.muted?'MUTED (M)':'SOUND (M)',880,29);
  for (const [label,bx] of LAYOUT.hudButtons){
    ctx.fillStyle='#292524'; rr(ctx,bx,6,76,28,7); ctx.fill();
    ctx.strokeStyle='#a8a29e'; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui'; ctx.textAlign='center';
    ctx.fillText(label,bx+38,25); ctx.textAlign='left';
  }
}
function drawCombat(ctx,st,W,H){
  ctx.save();
  const sh=Combat.screenShake;
  if (sh>0.5) ctx.translate((Math.random()-0.5)*sh,(Math.random()-0.5)*sh);
  drawBackdrop(ctx,W,H);
  // THE ONE RULE banner
  ctx.fillStyle='rgba(12,5,8,0.85)'; rr(ctx,14,50,772,52,10); ctx.fill();
  ctx.strokeStyle='#f59e0b'; ctx.lineWidth=2; ctx.stroke();
  ctx.textAlign='center';
  ctx.fillStyle='#fde68a'; ctx.font='bold 19px system-ui';
  ctx.fillText('THE ONE RULE: damage past Ward burns your deck into Ash.',400,73);
  ctx.fillStyle='#e7e5e4'; ctx.font='14px system-ui';
  ctx.fillText('Kindle burns it yourself for power. Rekindle brings Ash back. No cards = death.',400,94);
  drawRoadAhead(ctx,st);
  drawLog(ctx);
  drawKeeper(ctx,150,318,1.15);
  // hero nameplate + life bar + pills
  ctx.fillStyle='#fff'; ctx.font='bold 17px system-ui'; ctx.textAlign='center';
  ctx.fillText('THE KEEPER',150,428);
  const life=lifeTotal(), maxLife=Math.max(17,life+Combat.ashPile.length);
  ctx.fillStyle='#450a0a'; rr(ctx,70,436,160,16,8); ctx.fill();
  ctx.fillStyle='#22c55e'; rr(ctx,70,436,Math.max(16,160*life/maxLife),16,8); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui';
  ctx.fillText('♥ '+life+' cards = life',150,449);
  pill(ctx,104,458,'WARD '+Combat.playerBlock,'#1d4ed8');
  if (Combat.playerStatuses.strength>0) pill(ctx,196,458,'STR +'+Combat.playerStatuses.strength,'#c2410c');
  if (Combat.playerStatuses.burning>0) pill(ctx,150,484,'BURNING '+Combat.playerStatuses.burning,'#991b1b');
  if (Combat.playerStatuses.exposed>0) pill(ctx,150,484,'EXPOSED '+Combat.playerStatuses.exposed,'#a16207');
  drawEnemies(ctx,st);
  drawForecast(ctx,W);
  drawCardsUI(ctx,st);
  // damage bursts
  for (const d of Combat.damageNumbers){
    const y=d.y-(1-d.t)*46;
    ctx.save(); ctx.globalAlpha=Math.max(0,d.t);
    ctx.translate(d.x,y); ctx.rotate(-0.06);
    ctx.fillStyle='rgba(185,28,28,0.9)';
    ctx.beginPath();
    for (let i=0;i<12;i++){ const a=i*Math.PI/6, rad=i%2?26:42;
      const px=Math.cos(a)*rad*1.5, py=Math.sin(a)*rad*0.72;
      i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 26px system-ui'; ctx.textAlign='center';
    ctx.fillText(d.val,0,9);
    ctx.restore();
  }
  ctx.globalAlpha=1;
  drawFooter(ctx,W,H);
  ctx.restore();
}
function drawRoadAhead(ctx,st){
  ctx.fillStyle='rgba(12,5,8,0.85)'; rr(ctx,800,50,466,88,10); ctx.fill();
  ctx.strokeStyle='#78716c'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.fillStyle='#fde68a'; ctx.font='bold 13px system-ui'; ctx.textAlign='left';
  ctx.fillText('ROAD AHEAD · TURN '+Combat.turn,814,70);
  const next = st.map && st.currentNode ? availableNext(st.map,st.currentNode.id) : [];
  const shown = next.length?next:[];
  shown.slice(0,4).forEach((n,i)=>{
    const s=NODE_STYLE[n.type], x=830+i*108;
    ctx.fillStyle=s.color; rr(ctx,x,80,92,44,9); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 17px system-ui'; ctx.textAlign='center';
    ctx.fillText(s.icon,x+46,100);
    ctx.font='bold 11px system-ui'; ctx.fillText(s.label+' F'+(n.row+1),x+46,117);
  });
  if (!shown.length){
    ctx.fillStyle='#e7e5e4'; ctx.font='14px system-ui'; ctx.textAlign='center';
    ctx.fillText('The Cold Hearth is here.',1033,106);
  }
  if (Run.relics.length){
    ctx.fillStyle='#c4b5fd'; ctx.font='bold 12px system-ui'; ctx.textAlign='right';
    ctx.fillText('◆ '+Run.relics.map(relicName).join(' · '),1252,70);
    ctx.textAlign='left';
  }
  ctx.textAlign='left';
}
function drawLog(ctx){
  ctx.fillStyle='rgba(12,5,8,0.82)'; rr(ctx,14,112,300,112,10); ctx.fill();
  ctx.strokeStyle='rgba(251,191,36,0.55)'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.fillStyle='#fbbf24'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('COMBAT LOG',26,132);
  ctx.font='13px system-ui';
  Combat.log.slice(-4).forEach((line,i)=>{
    ctx.fillStyle=i===Combat.log.slice(-4).length-1?'#fff':'#d6d3d1';
    wrap(ctx,'• '+line,26,152+i*19,276,15);
  });
}
function drawForecast(ctx,W){
  const f=forecast();
  ctx.fillStyle=f.lethal?'rgba(127,29,29,0.92)':'rgba(12,5,8,0.88)';
  rr(ctx,240,486,800,30,9); ctx.fill();
  ctx.strokeStyle=f.lethal?'#fca5a5':'#f59e0b'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
  const extra=f.extras.length?' · '+f.extras.join(', '):'';
  ctx.fillText('FORECAST: incoming '+f.incoming+' · Ward '+Combat.playerBlock+
    ' absorbs · ending now burns '+f.totalBurn+' of '+f.life+' life'+extra+
    ' · hand holds ~'+f.handDmg+' dmg',640,506);
}
function drawFooter(ctx,W,H){
  ctx.fillStyle='rgba(12,5,8,0.9)'; ctx.fillRect(0,H-24,W,24);
  ctx.fillStyle='#fde68a'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  ctx.fillText(CONTENT_STRIP,W/2,H-7);
}
export function drawKeeper(ctx,x,y,scale){
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  ctx.fillStyle='rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(0,92,58,13,0,0,Math.PI*2); ctx.fill();
  // teal cloak with amber trim — visible against the nave
  const g=ctx.createLinearGradient(0,-90,0,95);
  g.addColorStop(0,'#0f766e'); g.addColorStop(1,'#042f2e');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(0,-84);
  ctx.quadraticCurveTo(-56,-20,-46,92); ctx.lineTo(46,92);
  ctx.quadraticCurveTo(56,-20,0,-84); ctx.fill();
  ctx.strokeStyle='#fbbf24'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#f59e0b'; ctx.fillRect(-42,44,84,8); // belt
  ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(-8,-44,16,88);
  // hood + face
  ctx.fillStyle='#134e4a';
  ctx.beginPath(); ctx.arc(0,-78,34,Math.PI*0.95,Math.PI*2.05); ctx.fill();
  ctx.fillStyle='#fcd9b8';
  ctx.beginPath(); ctx.ellipse(0,-70,21,25,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#111';
  ctx.beginPath(); ctx.arc(-8,-74,3.4,0,Math.PI*2); ctx.arc(8,-74,3.4,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#92400e'; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(0,-60,8,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  // sword card + ward card in hands
  ctx.save(); ctx.translate(-56,6); ctx.rotate(-0.35);
  ctx.fillStyle='#ea580c'; rr(ctx,-17,-26,34,52,5); ctx.fill();
  ctx.strokeStyle='#fde68a'; ctx.lineWidth=2; ctx.stroke();
  ctx.strokeStyle='#fff'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-8,14); ctx.lineTo(9,-14); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(56,6); ctx.rotate(0.35);
  ctx.fillStyle='#2563eb'; rr(ctx,-17,-26,34,52,5); ctx.fill();
  ctx.strokeStyle='#bfdbfe'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('⛨',0,8); ctx.restore();
  // lantern glow at chest
  const lg=ctx.createRadialGradient(0,-6,3,0,-6,44);
  lg.addColorStop(0,'rgba(251,191,36,0.85)'); lg.addColorStop(1,'rgba(251,191,36,0)');
  ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(0,-6,44,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fbbf24'; rr(ctx,-13,-20,26,30,6); ctx.fill();
  ctx.strokeStyle='#92400e'; ctx.lineWidth=2.5; ctx.stroke();
  ctx.fillStyle='#fff7ed'; ctx.font='bold 17px system-ui'; ctx.textAlign='center';
  ctx.fillText('🔥',0,3);
  ctx.restore();
}
function drawTitle(ctx,st,W,H){
  drawBackdrop(ctx,W,H);
  drawKeeper(ctx,215,430,1.55);
  ctx.textAlign='center';
  ctx.fillStyle='#fbbf24'; ctx.font='bold 92px system-ui';
  ctx.fillText('BURNWARD',700,178);
  ctx.fillStyle='#fb923c'; ctx.font='bold 27px system-ui';
  ctx.fillText('Your deck is your life. Burn it before they do.',700,222);
  ctx.fillStyle='rgba(12,5,8,0.85)'; rr(ctx,400,248,640,104,12); ctx.fill();
  ctx.strokeStyle='#f59e0b'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fde68a'; ctx.font='bold 18px system-ui';
  ctx.fillText('THE ONE RULE',700,278);
  ctx.fillStyle='#fff'; ctx.font='16px system-ui';
  wrap(ctx,'Damage past Ward burns cards off your deck into Ash. Kindle burns your own deck for power. Rekindle brings Ash back. Run out of cards and you die.',
    700,304,600,21);
  ctx.font='15px system-ui'; ctx.fillStyle='#e7e5e4';
  ctx.fillText('Climb 12 floors through 3 acts. Read intent + NEXT. Beat the Cold Hearth.',700,392);
  ctx.fillText('Click cards or keys 1-8 · E ends turn · H help · C codex · V deck · M mute',700,418);
  const b=LAYOUT.startBtn;
  ctx.fillStyle='#b45309'; rr(ctx,b.x,b.y,b.w,b.h,12); ctx.fill();
  ctx.strokeStyle='#fbbf24'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#fff7ed'; ctx.font='bold 25px system-ui';
  ctx.fillText('ENTER THE CATHEDRAL',b.x+b.w/2,b.y+40);
  ctx.fillStyle='#d6d3d1'; ctx.font='14px system-ui';
  ctx.fillText('Seed '+Run.seed+' · add ?seed=123 to the URL for a shared run',700,578);
  drawFooter(ctx,W,H);
}
function drawReward(ctx,st,W,H){
  drawBackdrop(ctx,W,H);
  ctx.textAlign='center';
  ctx.fillStyle='#fbbf24'; ctx.font='bold 42px system-ui';
  ctx.fillText('VICTORY — CHOOSE YOUR CARD',W/2,110);
  ctx.fillStyle='#e7e5e4'; ctx.font='17px system-ui';
  ctx.fillText('Deck = life: '+Run.deck.length+' cards · Ash '+Run.ash.length+
    ' · Gold '+Run.gold+' · Relics '+Run.relics.length,W/2,142);
  for (let i=0;i<3;i++){
    const id=st.rewardCards[i]; if(!id) continue;
    ctx.save(); ctx.translate(LAYOUT.rewardX[i],LAYOUT.rewardY); ctx.scale(1.55,1.55);
    drawCard(ctx,{id,upgraded:false},CARDS[id],0,0,false,false,true,-1);
    ctx.restore();
  }
  ctx.fillStyle='#44403c'; rr(ctx,540,500,200,56,10); ctx.fill();
  ctx.strokeStyle='#a8a29e'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='bold 17px system-ui';
  ctx.fillText('SKIP FOR +15 GOLD',640,535);
  drawFooter(ctx,W,H);
}
function drawChoice(ctx,st,W,H,title,color,text,labelA,labelB){
  drawBackdrop(ctx,W,H);
  drawKeeper(ctx,190,400,1.3);
  ctx.textAlign='center';
  ctx.fillStyle=color; ctx.font='bold 44px system-ui';
  ctx.fillText(title,W/2,140);
  ctx.fillStyle='rgba(12,5,8,0.85)'; rr(ctx,340,180,600,120,12); ctx.fill();
  ctx.strokeStyle=color; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='19px system-ui';
  wrap(ctx,text,640,228,540,26);
  ctx.font='15px system-ui'; ctx.fillStyle='#d6d3d1';
  ctx.fillText('Deck '+Run.deck.length+' · Ash '+Run.ash.length+' · Gold '+Run.gold,640,282);
  for (const [r,label] of [[LAYOUT.choiceA,labelA],[LAYOUT.choiceB,labelB]]){
    ctx.fillStyle='#7c2d12'; rr(ctx,r.x,r.y,r.w,r.h,12); ctx.fill();
    ctx.strokeStyle='#fbbf24'; ctx.lineWidth=2.5; ctx.stroke();
    ctx.fillStyle='#fff7ed'; ctx.font='bold 17px system-ui';
    wrap(ctx,label,r.x+r.w/2,r.y+32,r.w-30,21);
  }
  drawFooter(ctx,W,H);
}
function drawTreasure(ctx,st,W,H){
  drawBackdrop(ctx,W,H);
  ctx.textAlign='center';
  ctx.fillStyle='#f59e0b'; ctx.font='bold 48px system-ui';
  ctx.fillText('◆ TREASURE ◆',W/2,170);
  const id=st.lastRelic;
  ctx.fillStyle='rgba(12,5,8,0.88)'; rr(ctx,390,220,500,190,14); ctx.fill();
  ctx.strokeStyle='#fbbf24'; ctx.lineWidth=3; ctx.stroke();
  ctx.font='64px system-ui'; ctx.fillText('🏺',640,300);
  ctx.fillStyle='#fde68a'; ctx.font='bold 32px system-ui';
  ctx.fillText(id?relicName(id):'Gold',640,352);
  ctx.fillStyle='#fff'; ctx.font='18px system-ui';
  ctx.fillText(id?relicDesc(id):'+40 gold (all relics owned)',640,386);
  ctx.fillStyle='#d6d3d1'; ctx.font='16px system-ui';
  ctx.fillText('Relics owned: '+Run.relics.length+' / '+RELIC_COUNT+' · Click to continue',640,470);
  drawFooter(ctx,W,H);
}
function drawEnd(ctx,st,W,H,win){
  drawBackdrop(ctx,W,H);
  drawKeeper(ctx,640,330,1.5);
  ctx.textAlign='center';
  ctx.fillStyle=win?'#4ade80':'#ef4444'; ctx.font='bold 72px system-ui';
  ctx.fillText(win?'VICTORY':'DEFEAT',640,150);
  ctx.fillStyle='#fbbf24'; ctx.font='bold 34px system-ui';
  ctx.fillText('Grade: '+st.grade,640,198);
  ctx.fillStyle='rgba(12,5,8,0.88)'; rr(ctx,440,452,400,150,12); ctx.fill();
  ctx.strokeStyle='#f59e0b'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='18px system-ui';
  const s=Run.stats;
  ctx.fillText('Floors cleared: '+s.floors+' / '+FLOORS,640,488);
  ctx.fillText('Cards burned: '+s.cardsBurned+' · Ash restored: '+s.ashRestored,640,518);
  ctx.fillText('Damage dealt: '+s.damageDealt+' · Turns: '+s.turns,640,548);
  ctx.fillText('Deck left: '+Run.deck.length+' · Gold: '+Run.gold+' · Seed: '+Run.seed,640,578);
  ctx.fillStyle='#b45309'; rr(ctx,520,622,240,52,10); ctx.fill();
  ctx.strokeStyle='#fbbf24'; ctx.lineWidth=2.5; ctx.stroke();
  ctx.fillStyle='#fff7ed'; ctx.font='bold 21px system-ui';
  ctx.fillText('RESTART',640,656);
}
function drawOverlay(ctx,st,W,H){
  ctx.fillStyle='rgba(0,0,0,0.88)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#1c0f16'; rr(ctx,190,70,900,580,16); ctx.fill();
  ctx.strokeStyle='#fbbf24'; ctx.lineWidth=3; ctx.stroke();
  ctx.textAlign='center'; ctx.fillStyle='#fbbf24'; ctx.font='bold 34px system-ui';
  const titles={help:'HOW TO PLAY',codex:'CODEX',deck:'YOUR DECK',map:'THE EMBER ROAD'};
  ctx.fillText(titles[st.overlay]||'',640,122);
  ctx.fillStyle='#fff'; ctx.font='17px system-ui'; ctx.textAlign='left';
  let lines=[];
  if (st.overlay==='help') lines=[
    'THE ONE RULE: damage past Ward burns your deck into Ash.',
    'Kindle cards burn your own deck for power. Rekindle restores Ash.',
    'No cards left = death. Your deck is your life bar.',
    '',
    'Combat: click a card (or keys 1-8). Targeted cards then need a foe click.',
    'Foes show intent now + NEXT turn. The FORECAST bar prices ending your turn.',
    'Ward absorbs damage, then expires. Burning/Weak/Exposed stack.',
    'E or Space ends turn · Esc cancels · M mute · V deck · C codex · H help',
    '',
    'Map: click a glowing node. Fight / Elite / Rest / Event / Loot / Boss.',
    'After a fight pick 1 of 3 cards or skip for gold. Rest rekindles or upgrades.',
  ];
  else if (st.overlay==='codex') lines=[
    CONTENT_STRIP,'',
    '78 cards in 5 houses + 18 signature, each with an upgraded form.',
    '28 foe forms: 6 kinds x 4 epithets, 3 elites, 3-phase Cold Hearth.',
    '24 relics, all wired: Ward, energy, draw, Strength, Ash, gold.',
    '12 events: every choice is a real trade of gold, cards, Ash or relics.',
    '12 floors, 3 acts: '+ACT_NAMES.join(' → ')+'.',
    '',
    'Your relics: '+(Run.relics.length?Run.relics.map(relicName).join(', '):'none yet'),
  ];
  else if (st.overlay==='map'){
    const floor=(st.currentNode?st.currentNode.row:0)+1;
    lines=['You are on floor '+floor+' of '+FLOORS+' — Act '+actOf(floor)+': '+ACT_NAMES[actOf(floor)-1],''];
    if (st.map) for (let r=0;r<FLOORS;r++){
      const row=st.map.nodes.filter(n=>n.row===r)
        .map(n=>NODE_STYLE[n.type].label+(n.visited?' ✓':'')).join('   ');
      lines.push('Floor '+(r+1)+':  '+row);
    }
  }
  else if (st.overlay==='deck'){
    const counts={};
    for (const c of Run.deck) counts[cardName(c)]=(counts[cardName(c)]||0)+1;
    lines=['Deck ('+Run.deck.length+' = life) · Ash ('+Run.ash.length+')',''];
    const names=Object.keys(counts).sort();
    for (let i=0;i<names.length;i+=2)
      lines.push(names.slice(i,i+2).map(n=>counts[n]+'x '+n).join('      '));
    if (Run.ash.length) lines.push('','Ash: '+Run.ash.map(cardName).join(', '));
  }
  lines.slice(0,24).forEach((line,i)=>ctx.fillText(line,250,168+i*21));
  ctx.textAlign='center'; ctx.fillStyle='#d6d3d1'; ctx.font='15px system-ui';
  ctx.fillText('Click anywhere or press Esc to close',640,628);
}
