const hero = document.querySelector<HTMLElement>('.arrival')!;
const journey = hero.parentElement!;
const host = hero.querySelector<HTMLElement>('.space')!;
const photo = hero.querySelector('img')!;
const desktop = matchMedia('(min-width: 1025px) and (min-aspect-ratio: 10/9) and (pointer: fine)');
const canvas = hero.querySelector('canvas')!;
const ctx = canvas.getContext('2d');
const toggle = hero.querySelector<HTMLButtonElement>('.motion')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
let paused = Boolean(connection?.saveData);
try { paused ||= localStorage.getItem('experience-quality') === 'lite'; } catch {}

let visible = false, frame = 0, last = 0, time = 0, progress = 0;
let width = 0, height = 0, interval = 0;
const dust = Array.from({length: 88}, (_, i) => ({
  x: Math.random(), y: Math.random(), phase: Math.random()*6.28,
  depth: .2 + Math.random()*.8, warm: i%4 === 0, star: i%3 === 1
}));
const pose:import('../components/Landscape').Pose={travel:0,x:0,y:0};
let pointerX=0, pointerY=0;
function pointer(event:PointerEvent) {
  if (!pose.redraw || event.pointerType !== 'mouse') return;
  pointerX = 2*event.clientX/width-1;
  pointerY = 2*event.clientY/height-1;
}
function scroll() {
  progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / height));
  const range=journey.offsetHeight-height;
  const t=range>0 ? Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/range)) : 0;
  pose.travel=t*t*(3-2*t);
  journey.style.setProperty('--distance', Math.round(t*range)+'px');
  journey.style.setProperty('--scene',String(pose.travel));
  hero.style.setProperty('--dolly',String(pose.travel));
  if(visible && !document.hidden && progress<1) pose.redraw?.();
  hero.style.setProperty('--travel', String(progress));
}
function resize() {
  width = hero.clientWidth;
  height = hero.clientHeight;
  const ratio = Math.min(devicePixelRatio, 1.25, 1800 / Math.max(width,height));
  canvas.width = Math.round(width*ratio);
  canvas.height = Math.round(height*ratio);
  ctx?.setTransform(ratio,0,0,ratio,0,0);
  interval = 1000 / (width < 601 ? 15 : 24);
  scroll();
}
function draw(now: number) {
  if (!ctx) return;
  frame = requestAnimationFrame(draw);
  if (now-last < interval-1) return;
  const dt = Math.min(120, now-last)/1000;
  time += dt;
  last = now;
  if(pose.redraw && (Math.abs(pointerX-pose.x)+Math.abs(pointerY-pose.y)>.003)){
    const ease = 1-Math.exp(-8*dt);
    pose.x+=(pointerX-pose.x)*ease;
    pose.y+=(pointerY-pose.y)*ease;
    pose.redraw();
  }
  ctx.clearRect(0,0,width,height);
  const count = width < 601 ? 16 : width <= 1024 ? 40 : 88;
  for(let i=0;i<count;i++){
    const d = dust[i];
    const star = d.star && !d.warm;
    const phase = time*(.24+d.depth*.32)+d.phase;
    // Project a point at depth z along the same camera path as the terrain.
    const z = star ? 100 : 12+48*d.depth;
    const t = pose.travel;
    const perspective = (1+.19*t)*z/(z-4.7*t);
    const drift = star ? 0 : 20*Math.sin(phase*.4)/z;
    const u = d.warm ? .56+.37*d.x : d.x;
    const v = d.warm ? .5+.24*d.y : star ? .03+.32*d.y : .22+.58*d.y;
    const x = width*(.69+(u-.69)*perspective-.11*pose.x/z)+drift*8;
    const y = height*(.61+(v-.61)*perspective+.12*pose.y/z)+drift*5-progress*12;
    if(y<75 || (y<height*.45 && x>width*.14 && x<width*.78)) continue;
    ctx.globalAlpha = (.25+.15*Math.sin(phase))*(d.warm ? 1.4 : 1);
    ctx.fillStyle = d.warm ? '#ffe0a5' : '#ddeaff';
    ctx.beginPath();
    ctx.arc(x,y,(star ? .55 : .46+10/z)*perspective,0,Math.PI*2);
    ctx.fill();
  }
}
let dispose: (()=>void)|undefined;
let pending=false, failed=false;
function eligible(){
  return desktop.matches && !paused && !reduced.matches && !failed &&
    !connection?.saveData && (!navigator.hardwareConcurrency || navigator.hardwareConcurrency>=4);
}
async function enhance(){
  if(pending || dispose || !eligible()) return;
  pending=true;
  try {
    await photo.decode();
    if(!photo.currentSrc.endsWith('/horizon-wide.webp') || !eligible()) return;
    const probe=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});
    if(!probe) {failed=true;sync();return}
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    if(import.meta.env.DEV) await import('@vitejs/plugin-react/preamble');
    const {mount}=await import('../components/Landscape');
    if(eligible() && visible && !document.hidden) dispose=mount(host,pose,photo);
  } catch {
    failed=true;
    sync();
  } finally {pending=false}
}
function sync() {
  cancelAnimationFrame(frame);
  window.removeEventListener('scroll',scroll);
  const enabled = !paused && !reduced.matches;
  toggle.hidden = reduced.matches;
  toggle.setAttribute('aria-label',paused ? 'Resume motion' : 'Pause motion');
  document.documentElement.classList.toggle('moving', enabled);
  journey.classList.toggle('flight',eligible());
  if(!eligible()){
    dispose?.();
    dispose=undefined;
    pose.x=pose.y=pointerX=pointerY=0;
  }
  window.removeEventListener('pointermove',pointer);
  canvas.hidden = !enabled;
  if (enabled && visible && !document.hidden) {
    scroll();
    void enhance();
    window.addEventListener('pointermove',pointer);
    window.addEventListener('scroll',scroll,{passive:true});
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }
}
toggle.addEventListener('click',()=>{
  paused = !paused;
  if(!paused) failed=false;
  try {localStorage.setItem('experience-quality', paused ? 'lite' : 'auto')} catch {}
  sync();
});
new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.15; sync()},{threshold:.15}).observe(hero);
new ResizeObserver(resize).observe(hero);
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',sync);
resize();
sync();

desktop.addEventListener('change',sync);
photo.addEventListener('load',sync);
host.addEventListener('webglcontextlost',()=>{
  host.classList.remove('ready');
},true);
host.addEventListener('webglcontextrestored',()=>{if(visible && !document.hidden) pose.redraw?.()},true);
