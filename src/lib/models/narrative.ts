import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rounded,tube} from './geometry';
import type {Materials} from './palette';
type V=[number,number,number];
export function piece(g:T.Group,geo:T.BufferGeometry,mat:T.Material,p:V=[0,0,0],r:V=[0,0,0]){const o=new T.Mesh(geo,mat);o.position.set(...p);o.rotation.set(...r);g.add(o);return o}
export function slab(g:T.Group,m:T.Material,p:V,s:V,r=.04){return piece(g,rounded(...s,r),m,p)}
export function disc(g:T.Group,m:T.Material,p:V,r:number,h:number,rotate:V=[Math.PI/2,0,0]){return piece(g,new T.CylinderGeometry(r,r,h,32),m,p,rotate)}
export function cable(g:T.Group,m:T.Material,points:number[][],radius=.018){return piece(g,tube(points,radius),m)}
export function batch(group:T.Group){group.updateMatrixWorld(true);const inverse=group.matrixWorld.clone().invert(),buckets=new Map<T.Material,T.BufferGeometry[]>();for(const child of [...group.children])if(child instanceof T.Mesh&&!(child instanceof T.InstancedMesh)){const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();g.applyMatrix4(inverse.clone().multiply(child.matrixWorld));const list=buckets.get(child.material)||[];list.push(g);buckets.set(child.material,list);child.geometry.dispose();group.remove(child)}for(const [m,gs]of buckets){const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());if(g)piece(group,g,m)}}
export function panelTexture(width:number,height:number,draw:(ctx:CanvasRenderingContext2D)=>void){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d')!;draw(ctx);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return {canvas,ctx,texture,material:new T.MeshStandardMaterial({map:texture,roughness:.65,side:T.DoubleSide})}}
export function label(g:T.Group,text:string,p:V,w:number,h:number,color='#E8DFC9',background='#30383C'){
 const t=panelTexture(512,128,ctx=>{ctx.fillStyle=background;ctx.fillRect(0,0,512,128);ctx.fillStyle=color;ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,68)});piece(g,new T.PlaneGeometry(w,h),t.material,p,[0,Math.PI,0]);return t;
}
const glassMat=()=>new T.MeshPhysicalMaterial({color:'#BFD4DE',transparent:true,opacity:.16,roughness:.08,metalness:0});
export function radio(m:Materials){
 const root=new T.Group(),casing=new T.Group(),face=new T.Group(),speaker=new T.Group(),board=new T.Group(),knob=new T.Group(),antenna=new T.Group();root.name='vintage-radio';root.add(casing,face,speaker,board,knob,antenna);
 // Casing: blue shell, dark seam plate, rear battery cover, top vents, feet, bumpers, strap handle.
 slab(casing,m.dark,[0,0,.16],[3.44,2.14,.06],.16);
 slab(casing,m.blue,[0,0,.25],[3.4,2.1,.85],.16);
 slab(casing,m.dark,[0,0,-.19],[3.15,1.83,.08],.1);
 slab(casing,m.dark,[.4,-.2,.685],[1.6,1.1,.06],.05);
 disc(casing,m.brushedSteel,[.4,-.2,.72],.05,.03);
 for(let i=0;i<5;i++)slab(casing,m.dark,[-.8+i*.4,1.06,.45],[.18,.02,.3],.008);
 for(const x of [-1.15,1.15])slab(casing,m.dark,[x,-1.08,.15],[.40,.12,.55]);
 for(const x of [-1.62,1.62])for(const y of [-.95,.95])slab(casing,m.dark,[x,y,-.14],[.16,.16,.22],.05);
 for(const x of [-1.2,1.2]){slab(casing,m.dark,[x,1.28,.18],[.12,.5,.1],.04);disc(casing,m.steelDark,[x,1.06,.18],.07,.14,[0,0,0]);}
 slab(casing,m.dark,[0,1.56,.18],[2.52,.12,.1],.05);
 // Faceplate: clearcoat cream shell, inset panel, pinstripe, screws.
 slab(face,m.paintCream,[0,0,-.53],[3.4,2.1,.14],.14);
 slab(face,m.cream,[0,0,-.60],[3.18,1.88,.05],.1);
 slab(face,m.paintRed,[0,.78,-.63],[2.75,.035,.016],.007);
 for(const x of [-1.5,1.5])for(const y of [-.9,.9])disc(face,m.brushedSteel,[x,y,-.63],.035,.025);
 // Tuning window: printed dial, red needle under glass, polished frame.
 const dial=panelTexture(512,160,c=>{
  c.fillStyle='#20262A';c.fillRect(0,0,512,160);c.fillStyle='#E8DFC9';
  for(let i=0;i<=20;i++){const x=26+i*23,h=i%5===0?86:48;c.fillRect(x,96-h,3,h);}
  c.font='22px Arial';c.fillText('54',20,140);c.fillText('88',238,140);c.fillText('108',338,140);c.fillText('160',456,140);
 });
 piece(face,new T.PlaneGeometry(.9,.28),dial.material,[.87,.46,-.648],[0,Math.PI,0]);
 piece(face,new T.PlaneGeometry(.95,.34),glassMat(),[.87,.46,-.685],[0,Math.PI,0]);
 slab(face,m.chromeTrim,[.87,.645,-.66],[1.0,.03,.03],.01);slab(face,m.chromeTrim,[.87,.275,-.66],[1.0,.03,.03],.01);
 slab(face,m.chromeTrim,[.385,.46,-.66],[.03,.4,.03],.01);slab(face,m.chromeTrim,[1.355,.46,-.66],[.03,.4,.03],.01);
 slab(face,m.paintRed,[.94,.46,-.67],[.018,.24,.025],.003);

 // Speaker: recessed cone behind concentric grille rings and a dust cap.
 disc(speaker,m.dark,[-.65,-.03,-.67],.71,.08);disc(speaker,m.blue,[-.65,-.03,-.73],.60,.045);
 for(const r of [.18,.30,.42,.54,.63])piece(speaker,new T.TorusGeometry(r,.02,6,56),m.dark,[-.65,-.03,-.76]);
 {const cap=piece(speaker,new T.SphereGeometry(.19,24,12),m.dark,[-.65,-.03,-.75]);cap.scale.set(1,1,.45);}
 // Circuit board sits just behind the faceplate; expansion slides it +z into
 // the gap in front of the casing so it reveals during the exploded view.
 slab(board,m.pcb,[0,0,-.38],[2.75,1.5,.045],.02);
 for(let i=0;i<6;i++){slab(board,m.dark,[-1.03+i*.4,.3,-.44],[.24,.25,.11],.015);disc(board,m.copper,[-1+i*.4,-.35,-.45],.07,.13);}
 slab(board,m.dark,[-1.0,.35,-.47],[.5,.4,.18],.02);slab(board,m.brushedSteel,[-1.0,.35,-.565],[.42,.32,.02],.008);
 slab(board,m.brushedSteel,[1.0,-.35,-.44],[.34,.2,.06],.02);
 for(const z of [-.47,-.55])piece(board,new T.TorusGeometry(.12,.035,8,32),m.copper,[1.0,.35,z]);
 for(let i=0;i<4;i++)cable(board,m.copper,[[-1.1,-.55+i*.3,-.415],[.8,-.55+i*.3,-.415],[1.1,-.45+i*.3,-.415]],.012);
 // Knobs: large tuning knob (anchor group) plus a smaller volume knob beside it.
 disc(knob,m.blue,[0,0,0],.28,.17);disc(knob,m.dark,[0,0,-.10],.285,.03);
 disc(knob,m.cream,[0,0,-.10],.21,.035);slab(knob,m.paintRed,[0,.11,-.125],[.025,.13,.01],.003);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;piece(knob,rounded(.045,.07,.12,.01),m.dark,[Math.sin(a)*.28,Math.cos(a)*.28,-.02],[0,0,-a]);}
 disc(knob,m.dark,[-.62,0,.02],.17,.14);disc(knob,m.cream,[-.62,0,-.06],.12,.03);slab(knob,m.paintRed,[-.62,.07,-.085],[.02,.09,.01],.003);
 knob.position.set(.98,-.35,-.73);
 // Telescopic antenna on its pivot: three tapering sections and a tip ball.
 antenna.position.set(-1.35,.97,.18);
 disc(antenna,m.blue,[0,0,0],.09,.16,[0,0,0]);disc(antenna,m.steelDark,[0,0,-.06],.045,.05);
 cable(antenna,m.chromeTrim,[[0,.02,0],[-.09,.38,.025],[-.18,.75,.05]],.030);
 cable(antenna,m.chromeTrim,[[-.18,.75,.05],[-.24,.98,.06],[-.30,1.20,.065]],.023);
 cable(antenna,m.chromeTrim,[[-.30,1.20,.065],[-.36,1.43,.075],[-.42,1.65,.08]],.016);
 piece(antenna,new T.SphereGeometry(.035,14,10),m.brushedSteel,[-.42,1.65,.08]);
 slab(face,m.dark,[-1.25,-.82,-.63],[.5,.12,.02],.008);
 [casing,face,speaker,board,knob,antenna].forEach(batch);
 const mark=label(face,'AM / FM',[.88,-.8,-.635],.72,.14,'#30383C','#E8DFC9');
 return {root,casing,face,speaker,board,knob,antenna,textures:[mark,dial]};
}
export function collectionBox(m:Materials){
 const root=new T.Group(),box=new T.Group(),lid=new T.Group();root.name='collection-box';root.add(box,lid);
 // Carcass: blue base, cream walls with inner liner, rolled rim, corner protectors.
 slab(box,m.blue,[0,.02,0],[3.2,.16,2.2],.08);slab(box,m.dark,[0,.13,0],[2.95,.05,1.95],.04);
 for(const x of [-1.53,1.53]){slab(box,m.cream,[x,.61,0],[.15,1.1,2.2],.045);slab(box,m.cream,[x*.94,.60,0],[.05,.95,1.9],.02);}
 for(const z of [-1.03,1.03]){slab(box,m.cream,[0,.61,z],[3.2,1.1,.15],.045);slab(box,m.cream,[0,.60,z*.905],[2.95,.95,.05],.02);}
 for(const z of [-1.03,1.03])slab(box,m.blue,[0,1.17,z],[3.3,.08,.22],.03);
 for(const x of [-1.53,1.53])slab(box,m.blue,[x,1.17,0],[.22,.08,2.3],.03);
 for(const x of [-1.53,1.53])for(const z of [-1.03,1.03])slab(box,m.dark,[x,.62,z],[.18,1.0,.18],.04);
 for(const x of [-1.35,1.35])for(const z of [-.85,.85])disc(box,m.dark,[x,-.09,z],.07,.07,[0,0,0]);
 // Front latches with centre hasp, strap handle with vermilion grip, side handles.
 for(const x of [-.85,.85]){slab(box,m.paintRed,[x,.87,-1.12],[.25,.30,.08],.025);slab(box,m.brushedSteel,[x,.87,-1.17],[.10,.15,.028],.01);}
 slab(box,m.brushedSteel,[0,.95,-1.13],[.16,.22,.03],.01);
 piece(box,new T.TorusGeometry(.07,.018,6,20),m.brushedSteel,[0,.80,-1.16]);
 for(const x of [-.3,.3])slab(box,m.dark,[x,.62,-1.12],[.12,.16,.06],.02);
 disc(box,m.dark,[0,.58,-1.22],.045,.72,[0,0,Math.PI/2]);disc(box,m.paintRed,[0,.58,-1.22],.055,.3,[0,0,Math.PI/2]);
 for(const s of [-1,1])piece(box,new T.TorusGeometry(.22,.035,8,24,Math.PI),m.dark,[s*1.62,.68,0],[0,0,s>0?-Math.PI/2:Math.PI/2]);
 // Lid on its rear pivot: lined underside, rim strips, enamel badge on top.
 lid.position.set(0,1.18,1.08);
 slab(lid,m.blue,[0,.03,-1.08],[3.35,.15,2.35],.08);slab(lid,m.cream,[0,-.06,-1.08],[3.1,.06,2.1],.03);
 for(const z of [-1.08-1.13,-1.08+1.13])slab(lid,m.blue,[0,-.02,z],[3.35,.07,.08],.02);
 for(const x of [-1.6,1.6])slab(lid,m.blue,[x,-.02,-1.08],[.08,.07,2.3],.02);
 slab(lid,m.paintRed,[0,.115,-1.08],[.5,.025,.3],.01);
 const salvage:T.Group[]=[];
 for(let i=0;i<5;i++){
  const g=new T.Group();g.name='salvage-'+i;
  if(i<2){
   // Salvaged toy DC motors: can, endbell, shaft, brush plate.
   const canMat=i?m.blue:m.brushedSteel;
   disc(g,canMat,[0,0,0],.13,.5,[0,0,Math.PI/2]);disc(g,m.dark,[.28,0,0],.135,.08,[0,0,Math.PI/2]);
   disc(g,m.brass,[.33,0,0],.05,.04,[0,0,Math.PI/2]);disc(g,m.metal,[-.36,0,0],.025,.28,[0,0,Math.PI/2]);
   slab(g,m.copper,[.30,.09,0],[.08,.06,.16],.01);
  }else if(i===2){
   slab(g,m.pcb,[0,0,0],[.65,.05,.45],.02);slab(g,m.dark,[0,.06,0],[.2,.10,.17],.015);
   for(const x of [-.2,0,.2]){disc(g,m.dark,[x,.09,-.12],.035,.09,[0,0,0]);disc(g,m.blue,[x,.135,-.12],.035,.012,[0,0,0]);}
   for(let k=0;k<6;k++)slab(g,m.copper,[-.25+k*.1,.02,.24],[.03,.04,.04],.005);
  }else if(i===3){
   for(const x of [-.13,.13]){disc(g,m.dark,[x,0,0],.11,.3,[0,0,0]);disc(g,m.blue,[x,.155,0],.11,.015,[0,0,0]);cable(g,m.metal,[[x,-.15,0],[x+.04,-.3,.02]],.012);}
   disc(g,m.paintRed,[.32,-.02,0],.05,.12,[0,0,0]);cable(g,m.copper,[[.32,-.08,0],[.38,-.24,.03]],.010);
  }else{
   const pts:number[][]=[];for(let k=0;k<=28;k++){const a=k/28*Math.PI*4;pts.push([Math.cos(a)*.28,-.08+k/28*.16,(k%2?.05:-.02)+Math.sin(a)*.28]);}
   cable(g,m.paintRed,pts,.028);cable(g,m.metal,[[.28,0,.1],[.45,.05,.2],[.55,0,.12]],.02);
   disc(g,m.copper,[.57,0,.12],.018,.05,[0,0,Math.PI/2]);
  }
  batch(g);root.add(g);salvage.push(g);
 }
 batch(box);batch(lid);return {root,box,lid,salvage};
}
export function embeddedSystem(m:Materials){
 const root=new T.Group(),controller=new T.Group(),driver=new T.Group(),power=new T.Group();root.name='embedded-system';root.add(controller,driver,power);
 // Controller board: shield can with etched lid, crystal, header sockets, traces.
 slab(controller,m.pcb,[0,0,0],[1.8,.10,2.9],.06);
 slab(controller,m.steelDark,[0,.075,.35],[1.16,.05,1.16],.015);slab(controller,m.brushedSteel,[0,.20,.35],[1.1,.23,1.1],.035);
 slab(controller,m.pcb,[0,.12,-.65],[1.1,.09,.65],.025);slab(controller,m.brushedSteel,[0,.12,-1.42],[.62,.25,.35],.035);slab(controller,m.dark,[0,.12,-1.605],[.43,.13,.012],.008);
 slab(controller,m.brushedSteel,[-.55,.09,-.2],[.36,.08,.28],.02);slab(controller,m.dark,[.5,.09,.95],[.34,.07,.34],.015);
 for(const s of [-1,1])for(let i=0;i<12;i++){slab(controller,m.dark,[s*.75,.12,-1.17+i*.21],[.18,.16,.14],.018);slab(controller,m.copper,[s*.75,-.15,-1.17+i*.21],[.055,.30,.055],.008)}
 cable(controller,m.copper,[[-.42,.065,1],[.42,.065,1],[.42,.065,1.15],[-.42,.065,1.15],[-.42,.065,1.3],[.42,.065,1.3]],.018);
 driver.position.set(2.9,0,0);
 slab(driver,m.blue,[0,0,0],[1.35,.10,1.3],.05);slab(driver,m.dark,[0,.16,0],[.65,.24,.6],.03);
 for(let i=0;i<5;i++)slab(driver,m.brushedSteel,[-.25+i*.125,.35,0],[.045,.23,.6],.009);
 for(const x of [-.45,.45]){disc(driver,m.dark,[x,.14,-.35],.09,.18,[0,0,0]);disc(driver,m.blue,[x,.235,-.35],.09,.015,[0,0,0]);}
 slab(driver,m.copper,[0,.06,.45],[1.1,.03,.08],.008);
 for(const z of [-.52,.52]){slab(driver,m.blue,[0,.18,z],[1.05,.25,.21],.02);for(const x of [-.32,0,.32])disc(driver,m.brushedSteel,[x,.32,z],.055,.025,[0,0,0])}
 power.position.set(4.7,-.1,1.8);
 slab(power,m.dark,[0,0,0],[1.0,.48,1.5],.08);
 for(let i=0;i<5;i++)slab(power,m.steelDark,[-.32+i*.16,.26,0],[.06,.05,1.3],.01);
 for(const x of [-.28,.28])slab(power,m.paintRed,[x,.01,0],[.10,.51,1.54],.015);
 disc(power,m.dark,[0,.1,-.8],.09,.14,[Math.PI/2,0,0]);
 [controller,driver,power].forEach(batch);
 const ledMat=m.red.clone();
 disc(controller,ledMat,[.55,.11,-.65],.055,.035,[0,0,0]);
 const mkLabel=(g:T.Group,text:string,p:V,w:number,h:number)=>{
  const t=panelTexture(512,128,c=>{c.fillStyle='#30383C';c.fillRect(0,0,512,128);c.fillStyle='#E8DFC9';c.font='bold 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,68)});
  piece(g,new T.PlaneGeometry(w,h),t.material,p,[-Math.PI/2,0,0]);return t;
 };
 const labels=[mkLabel(controller,'CONTROLLER',[0,.335,.35],1.1,.17),mkLabel(driver,'MOTOR DRIVER',[0,.06,-.4],1.4,.19),mkLabel(power,'POWER',[0,.30,0],.7,.19)];
 const links=new T.Group();links.name='links';root.add(links);
 const signal=new T.CatmullRomCurve3([new T.Vector3(0,.25,0),new T.Vector3(1.2,.55,-.2),new T.Vector3(2.2,.5,-.1),new T.Vector3(2.9,.3,0)]);
 piece(links,new T.TubeGeometry(signal,64,.025,7,false),m.blue);
 cable(links,m.paintRed,[[4.7,0,1.2],[4,.3,.5],[2.9,.3,.5]],.03);cable(links,m.dark,[[4.4,0,1.2],[3.7,.4,.7],[2.6,.3,.5]],.03);
 cable(links,m.paintRed,[[2.6,.3,-.5],[3,.8,-1],[4,1,-1.2]],.025);cable(links,m.dark,[[2.9,.3,-.5],[3.3,.8,-1.3],[4.2,1,-1.2]],.025);batch(links);
 const packet=new T.Group();disc(packet,m.cream,[0,0,0],.09,.16);piece(packet,new T.SphereGeometry(.035,12,8),m.paintRed,[0,0,-.09]);root.add(packet);
 return {root,controller,driver,power,signal,packet,ledMat,labels};
}
export function application(m:Materials){
 const root=new T.Group(),ui=new T.Group(),logic=new T.Group(),state=new T.Group(),data=new T.Group();root.name='software-application';root.add(ui,logic,state,data);
 const screen=panelTexture(1024,640,()=>{});
 const eyelets=(g:T.Group,w:number,h:number,z:number)=>{for(const x of [-1,1])for(const y of [-1,1])piece(g,new T.TorusGeometry(.07,.02,6,20),m.brushedSteel,[x*(w/2-.18),y*(h/2-.18),z])};
 // UI layer: handset-style body, bezel, screen, side keys, chin dots.
 slab(ui,m.paintCream,[0,0,0],[4.2,2.8,.15],.12);
 slab(ui,m.dark,[0,0,-.105],[4.05,2.65,.05],.08);
 piece(ui,new T.PlaneGeometry(3.96,2.56),screen.material,[0,0,-.135],[0,Math.PI,0]);
 for(const y of [-.6,.0])slab(ui,m.dark,[2.11,y,.02],[.04,.4,.08],.015);
 for(let i=0;i<3;i++)disc(ui,m.chromeTrim,[-.18+i*.18,-1.38,-.135],.028,.015);
 // Logic layer: processor board with chip, coil, crystal and copper routing.
 slab(logic,m.pcb,[0,0,.30],[3.9,2.5,.10],.08);
 slab(logic,m.dark,[-1,0.35,.20],[1.1,.53,.12],.06);slab(logic,m.cream,[1,.35,.21],[1.1,.53,.12],.06);
 slab(logic,m.dark,[-1,.35,.22],[.8,.34,.06],.015);
 for(let i=0;i<6;i++){slab(logic,m.brushedSteel,[-1.32+i*.13,.56,.22],[.06,.05,.05],.005);slab(logic,m.brushedSteel,[-1.32+i*.13,.14,.22],[.06,.05,.05],.005);}
 piece(logic,new T.TorusGeometry(.17,.045,8,28),m.copper,[1,-.35,.17]);
 slab(logic,m.brushedSteel,[0,-.15,.20],[.4,.12,.08],.02);
 cable(logic,m.copper,[[0,-.7,.2],[0,.35,.2],[-1,.35,.2]],.025);cable(logic,m.copper,[[0,-.7,.2],[0,.05,.2],[1,.05,.2],[1,.35,.2]],.025);
 eyelets(logic,3.9,2.5,.24);
 // State layer: cream plate, dark state core with ring and indicators.
 slab(state,m.cream,[0,0,.6],[3.8,2.4,.10],.08);
 slab(state,m.dark,[0,0,.5],[2.5,.55,.10],.12);
 piece(state,new T.TorusGeometry(.34,.035,8,40),m.brushedSteel,[0,0,.44]);
 for(let i=0;i<3;i++)disc(state,i===1?m.paintRed:m.chromeTrim,[-.3+i*.3,.42,.45],.045,.03);
 eyelets(state,3.8,2.4,.54);
 // Data layer: service cards, chart line, database stack.
 slab(data,m.blue,[0,0,.90],[3.7,2.3,.10],.08);
 for(let i=0;i<3;i++){slab(data,m.cream,[-1.1+i*1.1,.1,.75],[.70,.9,.13],.06);for(let j=0;j<3;j++)slab(data,m.dark,[-1.1+i*1.1,.35-j*.22,.67],[.45,.035,.018],.006)}
 cable(data,m.paintRed,[[-1.45,.32,.66],[-1.1,.48,.66],[-.75,.3,.66],[-.45,.42,.66]],.014);
 for(let i=0;i<3;i++)disc(data,i===1?m.blue:m.dark,[1.1,.32-i*.17,.72],.20,.09);
 eyelets(data,3.7,2.3,.84);
 const tags=[label(logic,'INTERACTION',[0,1.02,.21],2,.25),label(state,'STATE',[0,.87,.5],1.4,.25),label(data,'DATA + SERVICES',[0,.87,.75],2.6,.24)];
 [ui,logic,state,data].forEach(batch);
 // Animated pieces stay addressable (added after batching, as before).
 const gate=slab(logic,m.paintRed,[0,-.7,.15],[.50,.32,.14],.06);
 const token=slab(state,m.paintRed,[-.8,0,.39],[.65,.40,.15],.09);
 const record=slab(data,m.paintRed,[-1.1,.1,.60],[.45,.65,.06],.04);
 const cursor=new T.Group();piece(cursor,new T.ConeGeometry(.12,.34,3),m.paintRed,[0,0,0],[Math.PI/2,0,0]);disc(cursor,m.dark,[0,0,.22],.035,.18);root.add(cursor);
 let previous=-1,previousMode="";
 function draw(progress:number,mode:"ideas"|"motor"="ideas"){const value=Math.round(progress*100);if(value===previous&&mode===previousMode)return;previousMode=mode;previous=value;progress=value/100;const c=screen.ctx;
  if(mode==='motor'){
   c.fillStyle='#F3EFE7';c.fillRect(0,0,1024,640);
   for(let i=0;i<3;i++){c.fillStyle=['#C9543B','#738A9B','#30383C'][i];c.beginPath();c.arc(48+i*34,40,11,0,7);c.fill();}
   c.fillStyle='#30383C';c.font='bold 58px Arial';c.fillText('Motor speed',65,110);c.font='28px Arial';c.fillStyle='#5e696e';c.fillText('Illustrative control',65,160);
   c.font='bold 92px Arial';c.fillText(Math.round(progress*80)+'%',670,275);c.font='30px Arial';c.fillText('Requested speed',65,265);
   c.fillStyle='#738A9B';c.fillRect(65,340,890,30);c.fillStyle='#C9543B';c.fillRect(65,340,890*progress,30);c.beginPath();c.arc(65+890*progress,355,32,0,Math.PI*2);c.fill();
   c.fillStyle='#D8D2C2';for(let i=0;i<=10;i++)c.fillRect(65+i*89,382,3,14);
   c.fillStyle='#30383C';c.font='28px Arial';c.fillText('Signal → Controller → Driver',65,480);c.fillText('Separate power for the motor',65,535);screen.texture.needsUpdate=true;return;
  }
  c.fillStyle='#F3EFE7';c.fillRect(0,0,1024,640);
  for(let i=0;i<3;i++){c.fillStyle=['#C9543B','#738A9B','#30383C'][i];c.beginPath();c.arc(48+i*34,40,11,0,7);c.fill();}
  c.fillStyle='#30383C';c.font='bold 45px Arial';c.fillText('Make room for an idea.',65,95);c.font='25px Arial';c.fillStyle='#5e696e';c.fillText('An illustrative application',65,145);
  c.fillStyle='#738A9B';c.fillRect(65,215,400,310);c.fillStyle='#e8dfc9';c.fillRect(510,215,448,310);c.fillStyle='#fff';c.font='bold 30px Arial';c.fillText('Later',90,260);c.fillText('Now',535,260);
  const x=90+progress*445;c.fillStyle='#fffaf2';c.fillRect(x,300,345,165);c.fillStyle='#30383C';c.font='bold 29px Arial';c.fillText('Try a variation',x+22,345);c.font='25px Arial';c.fillStyle='#5e696e';c.fillText(progress>.7?'In progress':'Ready to explore',x+22,395);
  c.fillStyle='#738A9B';c.fillRect(x+22,455,300,10);
  c.strokeStyle='#C9543B';c.lineWidth=5;c.beginPath();
  for(let i=0;i<=6;i++){const px=x+22+i*50,py=440-Math.abs(Math.sin(i*1.3+progress*4))*26;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();
  c.fillStyle=progress>.7?'#C9543B':'#738A9B';c.fillRect(x+22,420,220*(.15+.85*progress),12);
  c.fillStyle='#738A9B';c.beginPath();c.arc(560,480,26,0,7);c.fill();c.fillStyle='#F3EFE7';c.beginPath();c.arc(560,480,12,0,7);c.fill();
  screen.texture.needsUpdate=true;}
 draw(0);return {root,ui,logic,state,data,gate,token,record,cursor,draw,textures:[screen,...tags]};
}
