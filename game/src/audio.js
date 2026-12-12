let ctx = null;
let muted = false;
export function initAudio() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ ctx=null; } } }
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
export function beep(freq=440, dur=0.08, type='square', vol=0.08, slide=0) {
  if (muted || !ctx) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq+slide), ctx.currentTime+dur);
    g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime+dur);
  } catch(e){}
}
export const SFX = {
  play(){ beep(660,0.06,'square',0.07,200); },
  hit(){ beep(220,0.1,'sawtooth',0.1,-100); },
  burn(){ beep(120,0.15,'sawtooth',0.12,-60); },
  win(){ beep(523,0.1,'sine',0.1,0); setTimeout(()=>beep(659,0.1,'sine',0.1,0),100); setTimeout(()=>beep(784,0.15,'sine',0.1,0),200); },
  lose(){ beep(300,0.2,'sawtooth',0.1,-200); },
  click(){ beep(880,0.04,'square',0.05,0); },
  endturn(){ beep(440,0.06,'triangle',0.06,-50); },
};