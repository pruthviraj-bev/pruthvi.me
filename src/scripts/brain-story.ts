import {phase,clamp} from '../lib/brain/timeline';
import type {StoryInput} from '../components/brain/BrainScene';
const film=document.querySelector<HTMLElement>('.film')!,viewport=document.querySelector<HTMLElement>('.viewport')!,figure=document.querySelector<HTMLElement>('.childhood')!,opening=document.querySelector<HTMLElement>('.opening-copy')!,aperture=document.querySelector<SVGPathElement>('#head-aperture')!,mind=document.querySelector<HTMLElement>('.mind')!,host=document.querySelector<HTMLElement>('#story-canvas')!,button=document.querySelector<HTMLButtonElement>('.lite-toggle')!;
const discovery=document.querySelector<HTMLElement>('.discovery')!,taking=document.querySelector<HTMLElement>('.taking-apart')!,last=document.querySelector<HTMLElement>('.last-note')!;
const car=document.querySelector<HTMLElement>('.memory-car')!,exploded=document.querySelector<HTMLImageElement>('.memory-exploded')!,motor=document.querySelector<HTMLElement>('.memory-motor')!,prop=document.querySelector<HTMLElement>('.memory-prop')!;
let reduced=matchMedia('(prefers-reduced-motion: reduce)');const desktop=matchMedia('(min-width: 1000px) and (pointer: fine)');
const prefersReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
let lite=Boolean(saveData);try{lite ||=localStorage.getItem('brain-story-lite')==='true'}catch{}
const catCopy=document.querySelector<HTMLElement>('.cat-copy')!;
const input:StoryInput={progress:0};
let dispose:(()=>void)|undefined,loading=false,failed=false,visible=true,scheduled=0,anchorX=0,anchorY=0,height=0,range=0,p=0,smoothP=0,lastSampleT=0;
function paint(node:HTMLElement,opacity:number,y=0){node.style.opacity=String(opacity);node.style.visibility=opacity>.001?'visible':'hidden';node.style.transform=`translateY(${y}px)`;}
const chapterNodes=['radio','box','continuity','system','software','creation'].map(n=>document.querySelector<HTMLElement>('.'+n+'-copy')!);
const expandedMobile=document.querySelector<HTMLElement>('.expanded-mobile')!,expandedStill=document.querySelector<HTMLImageElement>('.expanded-current')!,result=document.querySelector<HTMLElement>('.mobile-result')!;
const expandedPrevious=document.querySelector<HTMLImageElement>('.expanded-previous')!;
const mobileStages:[number,string][]=[[.337,'radio'],[.39,'radio-open'],[.42,'box-opening'],[.455,'box-open'],[.468,'box-drop-1'],[.477,'box-drop-2'],[.485,'box-drop-3'],[.495,'box-filled'],[.505,'box-closing'],[.535,'box-closed'],[.575,'esp-base'],[.590,'esp-exploded'],[.61,'esp-wired'],[.665,'esp-assembled'],[.729,'application'],[.79,'layers'],[.94,'application-active']];
const stillAsset=(name:string)=>(name.startsWith('esp-')?'/prototype/brain/esp/':'/prototype/brain/story/')+name+'.webp';
const warmedStills=new Set<string>();
function warmStill(name:string){if(warmedStills.has(name))return;warmedStills.add(name);const image=new Image();image.src=stillAsset(name);}
expandedStill.addEventListener('load',request);expandedPrevious.addEventListener('load',request);
function sample(){
 const target=range?clamp(-film.getBoundingClientRect().top/range):0;
 // Smooth wheel/trackpad scrolling: ease progress toward the scroll target.
 // Large jumps (keyboard, scrollbar, programmatic seeks, reload restore)
 // snap instantly so positioning stays exact; small deltas glide.
 const now=performance.now(),dt=Math.min(100,Math.max(1,now-(lastSampleT||now)));lastSampleT=now;
 if(prefersReduced()||Math.abs(target-smoothP)>.02)smoothP=target;
 else{smoothP+=(target-smoothP)*(1-Math.exp(-dt*9));if(Math.abs(target-smoothP)<.0004)smoothP=target;}
 input.progress=smoothP;film.dataset.progress=smoothP.toFixed(5);const whole=smoothP;p=Math.min(1,whole/.34);
 const push=phase(p,.17,.31),dark=phase(p,.22,.26);
 figure.style.transform=`translate(${-push*innerWidth*.08}px,${push*height*.08}px) rotate(${3*(1-push)}deg) scale(${1+push*.28})`;
 figure.style.opacity=String(1-phase(p,.355,.40));paint(opening,1-phase(p,.16,.27),-35*push);
 const scale=.03+Math.pow(phase(p,.22,.40),4)*36;
 aperture.setAttribute('transform',`translate(${anchorX-push*innerWidth*.08} ${anchorY+push*height*.08}) scale(${scale})`);aperture.style.opacity=String(phase(p,.22,.27));
 mind.style.opacity=String(dark);mind.style.visibility=dark>.001?'visible':'hidden';document.body.classList.toggle('on-dark',p>.33&&film.getBoundingClientRect().bottom>height*.5);
 paint(discovery,phase(p,.40,.46)*(1-phase(p,.66,.70)),20*(1-phase(p,.40,.46)));
 paint(taking,phase(p,.70,.75)*(1-phase(whole,.337,.36)),20*(1-phase(p,.70,.75)));
 paint(last,phase(p,.96,1)*(1-phase(whole,.337,.36)));
 const explode=phase(p,.55,.83),focus=phase(p,.80,.93),attach=phase(p,.89,.97);
 paint(car,1-phase(p,.57,.68));car.style.transform=`translate(${(p-.4)*-25}px,${(p-.4)*-20}px) scale(${.95+phase(p,.4,.57)*.1}) rotate(${phase(p,.45,.60)*-5}deg)`;
 paint(exploded,phase(p,.57,.68)*(1-focus));exploded.style.transform=`translateY(${-12*explode}px) scale(${1+explode*.08})`;
 const pose=explode<.375?'exploded-25':explode<.625?'exploded-50':explode<.875?'exploded-75':'exploded';const src=`/prototype/brain/renders/${pose}-small.webp`;if(exploded.getAttribute('src')!==src)exploded.src=src;
 paint(motor,focus);motor.style.transform=`translateY(${30*(1-focus)}px) scale(${.9+focus*.1})`;
 prop.style.opacity=String(phase(p,.86,.91));prop.style.transform=`translateZ(0) translateX(${-42*(1-attach)}px) rotate(${phase(p,.973,1)*270}deg)`;
 const childhood=1-phase(whole,.337,.37);car.style.opacity=String(Number(car.style.opacity)*childhood);exploded.style.opacity=String(Number(exploded.style.opacity)*childhood);motor.style.opacity=String(Number(motor.style.opacity)*childhood);
 const ranges=[[.380,.388,.400,.415],[.430,.445,.482,.50],[.50,.52,.56,.58],[.57,.59,.646,.66],[.747,.765,.868,.89],[.89,.92,1.02,1.05]];
 chapterNodes.forEach((node,i)=>{const [a,b,c,d]=ranges[i];paint(node,phase(whole,a,b)*(1-phase(whole,c,d)),15*(1-phase(whole,a,b)))});
 paint(expandedMobile,phase(whole,.337,.37));
 let stage=0;for(let i=1;i<mobileStages.length;i++)if(whole>=mobileStages[i][0])stage=i;
 const stillName=mobileStages[stage][1],previousName=mobileStages[Math.max(0,stage-1)][1];
 const stillSrc=stillAsset(stillName);if(expandedStill.getAttribute('src')!==stillSrc)expandedStill.src=stillSrc;
 const previousSrc=stillAsset(previousName);if(expandedPrevious.getAttribute('src')!==previousSrc)expandedPrevious.src=previousSrc;
 if(whole>.30&&stage+1<mobileStages.length)warmStill(mobileStages[stage+1][1]);
 const mix=stage?(expandedStill.complete&&expandedStill.naturalWidth?phase(whole,mobileStages[stage][0],mobileStages[stage][0]+Math.min(.012,((mobileStages[stage+1]?.[0]??1.1)-mobileStages[stage][0])*.6)):0):1;
 const boardEntrance=stillName.startsWith('esp-')?phase(whole,.575,.610):1;
 expandedStill.style.opacity=String(boardEntrance*mix);expandedPrevious.style.opacity=String((1-mix)*(previousName.startsWith('esp-')?phase(whole,.575,.610):1));
 expandedStill.style.transform=`translateY(${(1-boardEntrance)*height*.35+18*(1-mix)-8*phase(whole,.50,.58)}px) scale(${1+.05*phase(whole,.74,.87)})`;
 expandedPrevious.style.transform=`translateY(${-8*phase(whole,.50,.58)}px) scale(${1+.05*phase(whole,.74,.87)})`;
 result.textContent=whole<.58?'':whole<.615?'The ESP32-S3 settles into the breadboard.':whole<.65?'The display, buttons and jumper wires connect.':whole<.70?'Yes, the display says hello.':whole<.744?'From a small screen to software.':whole<.89?'Interface → interaction → state → data':whole<.945?'Ready to explore.':'An interaction changes the state. The idea moves to Now.';
 p=whole;paint(catCopy,phase(p,.658,.671)*(1-phase(p,.683,.692)));if(visible&&!document.hidden&&p>.10)input.refresh?.();drawDust();
 if(Math.abs(target-smoothP)>.0004&&visible&&!document.hidden)request();
}
function measure(){
 figure.style.transform='rotate(3deg)';const r=figure.getBoundingClientRect(),v=viewport.getBoundingClientRect();anchorX=r.left+r.width*.50;anchorY=r.top-v.top+r.width*.20;height=viewport.clientHeight;range=film.offsetHeight-height;sample();
}
function request(){if(prefersReduced()){if(document.body.classList.contains("enhanced"))sync();return}if(scheduled)return;scheduled=requestAnimationFrame(()=>{scheduled=0;sample()})}
async function enhance(){
 if(loading||dispose||failed||lite||prefersReduced()||!desktop.matches||!visible||document.hidden)return;loading=true;
 try{const probe=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});if(!probe)throw Error('WebGL unavailable');probe.getExtension('WEBGL_lose_context')?.loseContext();
 if(import.meta.env.DEV)await import('@vitejs/plugin-react/preamble');const {mount}=await import('../components/brain/BrainScene');if(!lite&&!prefersReduced()&&desktop.matches&&visible)dispose=mount(host,input);
 }catch{failed=true;document.body.classList.remove('graphics-ready');}finally{loading=false}
}
function sync(){
 document.body.classList.toggle('enhanced',!prefersReduced());button.hidden=prefersReduced();button.setAttribute('aria-pressed',String(lite));button.textContent=lite?'Full experience':'Lighter experience';
 if(lite||prefersReduced()||!desktop.matches){dispose?.();dispose=undefined;document.body.classList.remove('graphics-ready');}else void enhance();
 if(prefersReduced()){document.body.classList.remove("on-dark")}else measure();
}
// Mobile dust is sampled only when scroll changes. It has no perpetual frame loop.
const dust=document.querySelector<HTMLCanvasElement>('.mobile-dust')!,ctx=dust.getContext('2d');
function drawDust(){
 if(!ctx||document.body.classList.contains('graphics-ready'))return;const w=dust.clientWidth,h=dust.clientHeight;if(!w||!h)return;
 if(dust.width!==w||dust.height!==h){dust.width=w;dust.height=h}ctx.clearRect(0,0,w,h);
 for(let i=0;i<16;i++){const z=8+(i*7%30),scale=z/(z-p*2);ctx.globalAlpha=.14+(i%4)*.035;ctx.fillStyle=i%5?'#a6b4bd':'#d6b28d';ctx.beginPath();ctx.arc(w*(.5+(((i*.618)%1)-.5)*scale),h*(.5+(((i*.381)%1)-.5)*scale),.65+2/z,0,6.283);ctx.fill()}
}
host.addEventListener('metricsrequest',()=>{host.dataset.metrics=JSON.stringify(input.metrics?.())});
host.addEventListener('storyready',()=>{document.body.classList.add('graphics-ready');sample()});
host.addEventListener('storyfailed',()=>{queueMicrotask(()=>{failed=true;dispose?.();dispose=undefined;document.body.classList.remove('graphics-ready');sample()})});
host.addEventListener('webglcontextlost',(event)=>{event.preventDefault();document.body.classList.remove('graphics-ready')},true);
host.addEventListener('webglcontextrestored',()=>{document.body.classList.add('graphics-ready');request()},true);
button.addEventListener('click',()=>{lite=!lite;failed=false;try{localStorage.setItem('brain-story-lite',String(lite))}catch{}sync()});
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',()=>{if(!prefersReduced())measure()});
function bindMotionPreference(){reduced.removeEventListener('change',sync);reduced=matchMedia('(prefers-reduced-motion: reduce)');reduced.addEventListener('change',sync)}
window.addEventListener('pageshow',()=>{bindMotionPreference();sync();request()});window.addEventListener('pagehide',()=>{dispose?.();dispose=undefined;cancelAnimationFrame(scheduled)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){bindMotionPreference();sync();request();void enhance()}});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){request();void enhance()}else document.body.classList.remove('on-dark')}).observe(film);
reduced.addEventListener('change',sync);desktop.addEventListener('change',sync);
document.querySelector('.skip-story')?.addEventListener('click',()=>{document.querySelector<HTMLElement>('#story-text')?.focus({preventScroll:true})});

sync();document.fonts.ready.then(()=>{if(!prefersReduced())measure()});
