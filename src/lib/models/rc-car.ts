import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {rounded,outline,tube,coachwork,glazing,bodyPoint} from './geometry';
import {createMaterials,type Materials} from './palette';
type Vec=[number,number,number];
function mesh(parent:T.Group,g:T.BufferGeometry,m:T.Material,p:Vec=[0,0,0],r:Vec=[0,0,0]){const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function block(p:T.Group,m:T.Material,pos:Vec,size:Vec,r=.03,rot:Vec=[0,0,0]){return mesh(p,rounded(...size,r),m,pos,rot)}
function cylinder(p:T.Group,m:T.Material,pos:Vec,r:number,h:number,rot:Vec=[Math.PI/2,0,0],seg=32){return mesh(p,new T.CylinderGeometry(r,r,h,seg),m,pos,rot)}
function wire(p:T.Group,m:T.Material,pts:number[][],r=.018){return mesh(p,tube(pts,r),m)}
function screw(p:T.Group,m:Materials,pos:Vec){cylinder(p,m.metal,pos,.044,.023,[0,0,0]);block(p,m.dark,[pos[0],pos[1]+.014,pos[2]],[.047,.006,.009],.002)}
function sphere(p:T.Group,m:T.Material,pos:Vec,r:number,scale:Vec=[1,1,1]){const o=mesh(p,new T.SphereGeometry(r,20,14),m,pos);o.scale.set(...scale);return o}
function lathe(p:T.Group,m:T.Material,pos:Vec,profile:[number,number][],seg=48,rot:Vec=[Math.PI/2,0,0]){
 return mesh(p,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),seg),m,pos,rot)}
function coil(parent:T.Group,m:T.Material,a:Vec,b:Vec,r=.052,wr=.013,turns=6){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
 const ref=Math.abs(dir.clone().normalize().y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0);
 const e1=new T.Vector3().crossVectors(dir,ref).normalize(),e2=new T.Vector3().crossVectors(dir,e1).normalize();
 const pts:number[][]=[],N=72;
 for(let i=0;i<=N;i++){const t=i/N,ang=t*turns*Math.PI*2;const c=A.clone().addScaledVector(dir,t).addScaledVector(e1,Math.cos(ang)*r).addScaledVector(e2,Math.sin(ang)*r);pts.push([c.x,c.y,c.z])}
 return wire(parent,m,pts,wr);
}
// Point on the body side surface at height y (solves bodyPoint's angle), for coachlines/door seams.
function sidePt(x:number,y:number,s:number):Vec{
 let lo=0,hi=Math.PI/2;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(bodyPoint(x,mid,.004)[1]<y)lo=mid;else hi=mid}
 const p=bodyPoint(x,(lo+hi)/2,.004);return [x,y,s>0?p[2]:-p[2]];
}
function mergeGroup(group:T.Group){
 group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert();const buckets=new Map<T.Material,T.BufferGeometry[]>();
 for(const o of [...group.children])if(o instanceof T.Mesh){
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
  const list=buckets.get(o.material)||[];list.push(g);buckets.set(o.material,list);o.geometry.dispose();group.remove(o);
 }
 for(const [m,gs] of buckets){const g=mergeGeometries(gs,false);gs.forEach(v=>v.dispose());if(g)mesh(group,g,m)}
}
export function createPropeller(m:Materials){
 const p=new T.Group();p.name='propeller';
 // Blade: aerofoil-ish planform, extruded, then twisted root→tip (≈30°→10°)
 // with thickness taper. Disc lies in XY, rotation axis is local Z.
 const outlinePts:[number,number][]=[[.07,.08],[.28,.20],[.55,.27],[.80,.29],[1.02,.24],[1.15,.14],[1.21,.02],[1.15,-.09],[.95,-.16],[.70,-.19],[.45,-.175],[.24,-.115],[.09,-.055]];
 const shape=new T.Shape();shape.moveTo(...outlinePts[0]);shape.splineThru(outlinePts.slice(1).map(v=>new T.Vector2(...v)));shape.closePath();
 let blade:T.BufferGeometry=new T.ExtrudeGeometry(shape,{depth:.026,bevelEnabled:true,bevelThickness:.010,bevelSize:.010,bevelSegments:2,curveSegments:24});
 blade.translate(0,0,-.013);blade=mergeVertices(blade,1e-4);
 {const pos=blade.attributes.position as T.BufferAttribute;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i)-.01,z=pos.getZ(i);
   const t=T.MathUtils.clamp((x-.07)/1.14,0,1),ang=T.MathUtils.lerp(.62,.20,t),tap=1-.55*t;
   const y2=y*Math.cos(ang)-z*tap*Math.sin(ang)+.01,z2=y*Math.sin(ang)+z*tap*Math.cos(ang);
   pos.setXYZ(i,x,y2,z2);}
  blade.computeVertexNormals();
  const uv=new Float32Array(pos.count*2);for(let i=0;i<pos.count;i++){uv[i*2]=pos.getX(i)/2.5;uv[i*2+1]=pos.getY(i)/2.5}
  blade.setAttribute('uv',new T.BufferAttribute(uv,2));}
 mesh(p,blade,m.paintRed);mesh(p,blade.clone(),m.paintRed,[0,0,0],[0,0,Math.PI]);
 // Spun hub with domed spinner nose (-Z, toward viewer), backplate and hex bolt.
 lathe(p,m.paintRed,[0,0,0],[[.001,-.13],[.045,-.12],[.08,-.09],[.105,-.05],[.115,0],[.115,.05],[.09,.08],[.001,.085]],40);
 cylinder(p,m.dark,[0,0,.082],.15,.028);
 cylinder(p,m.chromeTrim,[0,0,-.132],.042,.05,[Math.PI/2,0,0],6);
 mergeGroup(p);return p;
}
export function createMotor(m:Materials){
 const p=new T.Group();p.name='motor';
 const zinc=m.metal.clone();zinc.color.set('#BCC3C6');zinc.roughness=.59;zinc.metalness=.74;zinc.bumpMap=m.cream.bumpMap;zinc.bumpScale=.004;
 m.metal.addEventListener('dispose',()=>zinc.dispose());
 // Flattened circular stamped can, rather than a rounded rectangular box.
 // Local shaft axis/tip and story attachment contract remain unchanged.
 function profile(r=.30,flat=.235){
  const s=new T.Shape(),a=Math.asin(flat/r),x=Math.sqrt(r*r-flat*flat);
  s.moveTo(-x,flat);s.lineTo(x,flat);s.absarc(0,0,r,a,-a,true);
  s.lineTo(-x,-flat);s.absarc(0,0,r,Math.PI+a,Math.PI-a,true);s.closePath();return s;
 }
 function extrude(shape:T.Shape,depth:number,z:number,material:T.Material,bevel=.009){
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:28,steps:1});g.translate(0,0,z-depth/2);return mesh(p,g,material);
 }
 extrude(profile(),.73,-.055,zinc);
 // Shallow stamped front with actual ventilation apertures and rolled lip.
 const front=profile(.298,.233);
 for(const side of [-1,1]){const h=new T.Path();h.absellipse(side*.245,-.035,.021,.045,0,Math.PI*2,true,.25*side);front.holes.push(h);}
 extrude(front,.018,-.434,zinc,.006);
 for(const side of [-1,1]){const o=mesh(p,new T.CircleGeometry(.046,24),m.dark,[side*.245,-.035,-.452],[0,Math.PI,0]);o.scale.x=.5;}
 cylinder(p,m.metal,[0,0,-.46],.090,.026);
 cylinder(p,m.steelDark,[0,0,-.477],.051,.007);
 cylinder(p,m.metal,[0,0,-.638],.029,.314);
 sphere(p,m.metal,[0,0,-.795],.029,[1,1,.25]);
 // Rounded moulded red endbell follows the can's curved sides.
 extrude(profile(.299,.232),.135,.387,m.paintRed,.018);
 cylinder(p,m.paintRed,[0,0,.477],.164,.075);
 cylinder(p,m.paintRed,[0,0,.52],.137,.016);
 cylinder(p,m.metal,[0,0,.537],.027,.018);
 block(p,m.dark,[0,.075,.533],[.13,.018,.006],.005);
 for(const side of [-1,1]){
  // Side brush recess and the folded steel retaining tongue.
  block(p,m.red,[side*.272,-.015,.41],[.035,.08,.095],.014);
  block(p,m.dark,[side*.293,-.01,.325],[.008,.042,.04],.005);
  block(p,m.metal,[side*.298,-.065,.313],[.012,.035,.085],.004);
 }
 // Cream insulating bridge lies across the top, with pierced brass terminals.
 block(p,m.cream,[0,.254,.385],[.34,.042,.115],.018);
 for(const side of [-1,1]){
  const tab=new T.Shape();tab.moveTo(-.067,-.033);tab.lineTo(.067,-.033);tab.quadraticCurveTo(.085,0,.067,.033);tab.lineTo(-.067,.033);tab.closePath();
  const hole=new T.Path();hole.absellipse(side*.035,0,.022,.018,0,Math.PI*2,true,0);tab.holes.push(hole);
  const g=new T.ExtrudeGeometry(tab,{depth:.007,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1,curveSegments:16});
  mesh(p,g,m.brass,[side*.215,.249,.385],[-Math.PI/2,0,0]);
  sphere(p,m.metal,[side*.16,0,.49],.019,[1,.65,1]);
 }
 mergeGroup(p);return p;
}
function wheel(m:Materials){
 const p=new T.Group();
 // Tyre carcass: lathed profile with rounded shoulders; local axis Z, face +Z.
 lathe(p,m.rubber,[0,0,0],[[.245,-.20],[.38,-.215],[.49,-.20],[.55,-.14],[.575,-.05],[.575,.05],[.55,.14],[.49,.20],[.38,.215],[.245,.20]],40);
 for(const s of [-1,1])mesh(p,new T.TorusGeometry(.50,.008,5,40),m.dark,[0,0,s*.185]);
 // Chevron tread blocks plus a staggered centre rib (merged into the tyre).
 for(let i=0;i<20;i++){const a=i*Math.PI/10,a2=a+Math.PI/20;
  for(const s of [-1,1])block(p,m.rubber,[Math.sin(a)*.562,Math.cos(a)*.562,s*.088],[.17,.05,.115],.014,[0,s*.5,-a+s*.18]);
  block(p,m.rubber,[Math.sin(a2)*.570,Math.cos(a2)*.570,0],[.13,.04,.075],.012,[0,0,-a2]);}
 // Recessed rim: dark barrel, cream face with polished lip, five spokes,
 // brake disc and calliper visible through the spoke gaps.
 cylinder(p,m.dark,[0,0,.02],.335,.30);
 cylinder(p,m.metal,[0,0,.105],.235,.018);
 {const a=2.6;block(p,m.paintRed,[Math.sin(a)*.19,Math.cos(a)*.19,.105],[.09,.14,.07],.02,[0,0,-a]);}
 cylinder(p,m.cream,[0,0,.165],.335,.045);
 cylinder(p,m.dark,[0,0,.192],.255,.02);
 mesh(p,new T.TorusGeometry(.325,.020,8,40),m.metal,[0,0,.19]);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5+Math.PI/5;block(p,m.cream,[Math.sin(a)*.165,Math.cos(a)*.165,.205],[.085,.25,.05],.016,[0,0,-a]);}
 cylinder(p,m.dark,[0,0,.225],.115,.08);
 cylinder(p,m.paintRed,[0,0,.275],.056,.03);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;mesh(p,new T.CylinderGeometry(.017,.017,.02,6),m.metal,[Math.sin(a)*.078,Math.cos(a)*.078,.272],[Math.PI/2,0,0]);}
 mergeGroup(p);return p;
}
export function createRCCar(){
 const m=createMaterials(),root=new T.Group();
 const label=document.createElement('canvas');label.width=256;label.height=256;const ctx=label.getContext('2d')!;
 ctx.fillStyle='#E8DFC9';ctx.fillRect(0,0,256,256);ctx.fillStyle='#30383C';ctx.font='bold 160px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('07',128,137);
 const labelTexture=new T.CanvasTexture(label);labelTexture.colorSpace=T.SRGBColorSpace;
 const labelMaterial=new T.MeshStandardMaterial({map:labelTexture,roughness:.6});root.name='rc-car';
 const moving:{group:T.Group,base:T.Vector3,offset:T.Vector3,turn:number}[]=[];
 function part(name:string,pos:Vec,offset:Vec,turn=0){const g=new T.Group();g.name=name;g.position.set(...pos);root.add(g);moving.push({group:g,base:g.position.clone(),offset:new T.Vector3(...offset),turn});return g}
 const chassis=part('chassis',[0,0,0],[0,0,0]);
 const plan=[[-2,-.58],[-1.78,-.80],[1.65,-.77],[1.99,-.54],[1.99,.54],[1.65,.77],[-1.78,.80],[-2,.58]];
 mesh(chassis,outline(plan,.12,.05),m.blue,[0,.67,0],[-Math.PI/2,0,0]);
 // Recessed belly pan and skid plates so the underside is finished, not a slab.
 mesh(chassis,outline(plan.map(([x,z])=>[x*.88,z*.82]),.06,.03),m.dark,[0,.585,0],[-Math.PI/2,0,0]);
 for(const x of [-1.78,1.72])block(chassis,m.brushedSteel,[x,.60,0],[.5,.05,.8],.02,[0,0,x<0?.1:-.1]);
 for(const z of [-.65,.65])block(chassis,m.metal,[0,.80,z],[3.28,.10,.095],.025);
 // Centre spine with shaft-drive tube, diff housings, suspension arms and
 // coil-over dampers between shock towers and arms.
 block(chassis,m.dark,[0,.80,0],[2.6,.13,.30],.05);
 cylinder(chassis,m.steelDark,[.55,.84,0],.045,1.7,[0,0,Math.PI/2]);
 for(const x of [-1.4,1.32]){
  block(chassis,m.dark,[x,.78,0],[.36,.19,1.86],.055);
  block(chassis,m.dark,[x,.72,0],[.34,.26,.48],.06);
  cylinder(chassis,m.steelDark,[x,.72,0],.13,.52);
  block(chassis,m.blue,[x,.97,0],[.07,.36,1.0],.025);
  for(const z of [-.57,.57]){
   const top:Vec=[x,1.10,z*.88],bot:Vec=[x,.82,z*1.36];
   wire(chassis,m.dark,[[top[0],top[1],top[2]],[(top[0]+bot[0])/2,.99,(top[2]+bot[2])/2],[bot[0],bot[1],bot[2]]],.032);
   const mid:Vec=[(top[0]+bot[0])/2,1.09,(top[2]+bot[2])/2];
   wire(chassis,m.chromeTrim,[mid,bot],.014);
   const a2:Vec=[x,.86,z*1.30],b2:Vec=[x,1.07,z*1.02];coil(chassis,m.paintRed,a2,b2,.055,.013,6);
   block(chassis,m.blue,[x,.78,z*1.43],[.60,.10,.40],.03,[0,0,z*.2]);
  }
 }
 const shell=part('shell',[0,0,0],[.15,1.75,0],-.08);
 mesh(shell,coachwork(),m.paintCream);
 // Wheel-arch lips and dark wells sell the arch cut-outs in the coachwork.
 for(const x of [-1.4,1.32])for(const s of [-1,1]){
  const z=s*(x<0?.80:.74);
  mesh(shell,new T.TorusGeometry(.60,.045,8,28,Math.PI*.78),m.paintCream,[x,.66,z],[0,0,.35]);
 }
 // Glazing with polished edge trim; the cream pillars between panes remain body colour.
 const glazeEdge=(x0:number,x1:number,a0:number,a1:number,skip=false)=>{
  if(skip)return;const pts:number[][]=[];for(let i=0;i<=6;i++){const t=i/6;pts.push(bodyPoint(T.MathUtils.lerp(x0,x1,t),T.MathUtils.lerp(a0,a1,t),.02))}
  wire(shell,m.chromeTrim,pts,.013);};
 for(const s of [-1,1]){
  const a0=s===1?.14:Math.PI-.14,a1=s===1?.73:Math.PI-.73;
  mesh(shell,glazing(-1.04,.88,-.40,.38,a0,a1),m.glass);
  glazeEdge(-1.04,.88,a0,a0);glazeEdge(-1.04,-.40,a0,a1);glazeEdge(.88,.38,a1,a0);
  wire(shell,m.paintCream,[bodyPoint(.04,s===1?.12:Math.PI-.12,.024),bodyPoint(.04,s===1?.42:Math.PI-.42,.024),bodyPoint(.04,s===1?.77:Math.PI-.77,.024)],.024);
 }
 mesh(shell,glazing(-1.08,-.50,-1.08,-.50,.83,Math.PI-.83),m.glass);
 glazeEdge(-1.08,-.50,.83,.83);glazeEdge(-1.08,-.50,Math.PI-.83,Math.PI-.83);
 mesh(shell,glazing(.54,.94,.54,.94,.83,Math.PI-.83),m.glass);
 // Painted coachlines follow the side surface; door seams stay whisper-thin.
 for(const s of [-1,1]){
  const pts:number[][]=[];for(let x=-1.55;x<=1.82;x+=.17)pts.push(sidePt(x,1.21,s)as unknown as number[]);
  wire(shell,m.paintRed,pts,.021);
  for(const dx of [-.38,.80]){const seam:number[][]=[],top=Math.min(1.72,bodyPoint(dx,Math.PI/2,.004)[1]-.16);for(let y=1.16;y<=top;y+=.14)seam.push(sidePt(dx,y,s)as unknown as number[]);if(seam.length>1)wire(shell,m.dark,seam,.008);}
  // Mirrors on stalks at the A-pillar base.
  wire(shell,m.dark,[[ -.72,1.42,s*.74],[-.78,1.52,s*.86]],.016);
  block(shell,m.dark,[-.80,1.55,s*.90],[.07,.13,.17],.03,[0,s*.3,0]);
  block(shell,m.chromeTrim,[-.845,1.55,s*.90],[.015,.10,.14],.02,[0,s*.3,0]);
 }
 mesh(shell,new T.PlaneGeometry(.40,.36),labelMaterial,[0,1.99,0],[-Math.PI/2,0,Math.PI/2]);
 for(const x of [1.30,1.44,1.58])block(shell,m.dark,[x,1.405,0],[.045,.025,.66],.008,[0,0,-.16]);
 // Rear deck intake scoop.
 block(shell,m.dark,[1.02,1.52,0],[.34,.05,.5],.02,[0,0,-.5]);
 // Front fascia: inset panel, round headlights with polished rings, indicators.
 block(shell,m.dark,[-2.03,1.13,0],[.06,.17,.96],.03);
 for(const z of [-.34,.34]){
  cylinder(shell,m.lensCream,[-2.07,1.13,z],.068,.05,[0,0,Math.PI/2]);
  mesh(shell,new T.TorusGeometry(.072,.013,6,28),m.chromeTrim,[-2.09,1.13,z],[0,Math.PI/2,0]);
  block(shell,m.amberLens,[-2.06,1.13,z*1.38],[.04,.07,.15],.015);
 }
 for(const y of [1.09,1.17])block(shell,m.dark,[-2.065,y,0],[.03,.018,.5],.006);
 // Rear panel: tail lights, plate recess and exhaust.
 block(shell,m.dark,[1.945,1.12,0],[.06,.16,.92],.03);
 for(const z of [-.36,.36])block(shell,m.paintRed,[1.985,1.12,z],[.045,.11,.26],.02);
 block(shell,m.cream,[1.985,1.12,0],[.03,.14,.34],.01);
 cylinder(shell,m.steelDark,[1.99,.90,.45],.046,.16,[0,0,Math.PI/2]);
 cylinder(shell,m.dark,[2.06,.90,.45],.034,.02,[0,0,Math.PI/2]);
 // Wing: extruded aerofoil section, endplates and swan-neck mounts.
 {const w=new T.Shape();w.moveTo(-.18,0);w.quadraticCurveTo(-.17,.045,.05,.038);w.lineTo(.18,.006);w.quadraticCurveTo(.185,-.012,.1,-.018);w.lineTo(-.12,-.02);w.quadraticCurveTo(-.18,-.012,-.18,0);
  const wg=new T.ExtrudeGeometry(w,{depth:1.66,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:10});wg.translate(0,0,-.83);
  mesh(shell,wg,m.paintCream,[1.74,1.74,0],[0,0,-.12]);
  for(const z of [-.85,.85])block(shell,m.paintRed,[1.74,1.74,z],[.44,.20,.03],.02,[0,0,-.12]);
  for(const z of [-.30,.30])wire(shell,m.blue,[[1.52,1.36,z],[1.60,1.52,z],[1.74,1.69,z]],.028);}
 const bumpers=part('bumpers',[0,0,0],[-.15,-.10,0]);
 // Wrap-around bumpers following the plan view, with polished overriders.
 mesh(bumpers,outline([[-2.20,-.50],[-2.24,0],[-2.20,.50],[-2.02,.70],[-1.88,.58],[-1.88,-.58],[-2.02,-.70]],.15,.05),m.dark,[0,.84,0],[-Math.PI/2,0,0]);
 mesh(bumpers,outline([[2.14,-.48],[2.18,0],[2.14,.48],[1.98,.66],[1.86,.54],[1.86,-.54],[1.98,-.66]],.15,.05),m.dark,[0,.84,0],[-Math.PI/2,0,0]);
 for(const x of [-2.16,2.10])for(const z of [-.38,.38])block(bumpers,m.chromeTrim,[x,.88,z],[.14,.07,.16],.02);
 const battery=part('battery',[-.50,.91,0],[-.48,.48,-.10]);
 block(battery,m.dark,[0,0,0],[1.08,.34,.70],.08);
 for(let i=0;i<4;i++){const x=-.36+i*.24;cylinder(battery,m.dark,[x,.185,0],.105,.62);cylinder(battery,m.cream,[x,.185,0],.109,.10);}
 for(const x of [-.35,.35])block(battery,m.paintRed,[x,.01,0],[.11,.37,.73],.015);
 block(battery,m.cream,[ -.45,.185,.28],[.16,.05,.12],.015);
 cylinder(battery,m.copper,[-.45,.22,.28],.028,.05,[0,0,0]);
 const board=part('receiver',[.57,.91,0],[.64,.72,-.12]);
 block(board,m.pcb,[0,0,0],[.73,.055,.62],.03);
 block(board,m.dark,[.05,.075,.05],[.30,.10,.28],.014);
 for(let i=0;i<5;i++)block(board,m.brushedSteel,[.05,.135,-.05+i*.055],[.28,.03,.018],.004);
 block(board,m.dark,[-.24,.10,.16],[.24,.15,.20],.02);
 cylinder(board,m.cream,[-.24,.19,.16],.05,.035,[0,0,0]);
 block(board,m.chromeTrim,[-.16,.205,.16],[.16,.02,.045],.008,[0,.5,0]);
 for(const s of [-1,1])for(let i=0;i<7;i++){block(board,m.copper,[-.28+i*.09,.06,s*.24],[.025,.07,.05],.004);}
 for(const x of [-.27,.27]){cylinder(board,m.blue,[x,.07,-.08],.046,.12,[0,0,0]);screw(board,m,[x,.045,.25]);}
 wire(board,m.copper,[[-.26,.031,-.15],[-.20,.031,-.15],[-.20,.031,.15],[.20,.031,.15]],.006);
 wire(board,m.dark,[[.2,.1,-.2],[.36,.42,-.25],[.24,.68,-.27]],.012);
 const mount=part('motor-mount',[1.30,.94,0],[.28,.20,.05]);
 block(mount,m.blue,[0,-.02,0],[.64,.09,.81],.035);
 for(const z of [-.33,.33])block(mount,m.blue,[0,.14,z],[.63,.32,.09],.025);
 for(const z of [-.18,.18])block(mount,m.dark,[0,.03,z],[.4,.02,.12],.008);
 for(const x of [-.24,.24])for(const z of [-.3,.3])screw(mount,m,[x,.045,z]);
 const motor=part('motor',[1.30,1.17,0],[1.10,.88,1.35]);motor.add(createMotor(m));
 const wires=part('connecting-wires',[0,0,0],[.05,.20,-.25]);
 wire(wires,m.paintRed,[[-.11,1.04,.25],[.05,1.22,.38],[.57,1.16,.31],[1.25,1.17,.57]],.026);
 wire(wires,m.dark,[[-.11,.99,-.25],[.10,1.12,-.40],[.57,1.1,-.32],[1.41,1.17,.57]],.027);
 for(const x of [-1.4,1.32]){
  const axle=part(x<0?'axle-front':'axle-rear',[x,.64,0],[x*.14,-.12,0]);cylinder(axle,m.metal,[0,0,0],.065,2.29);
  for(const z of [-.95,.95])mesh(axle,new T.CylinderGeometry(.088,.088,.10,6),m.steelDark,[0,0,z],[Math.PI/2,0,0]);
  for(const z of [-1.09,1.09]){const g=part(`wheel-${x<0?'front':'rear'}-${z<0?'left':'right'}`,[x,.64,z],[x*.13,.08,Math.sign(z)*.67]);const w=wheel(m);if(z<0)w.rotation.y=Math.PI;g.add(w);}
 }
 for(const x of [-1.7,1.66])for(const z of [-.57,.57])screw(chassis,m,[x,.77,z]);
 const propeller=part('propeller',[1.30,1.17,-.79],[1.10,.88,1.35]);propeller.add(createPropeller(m));propeller.visible=false;
 for(const p of moving)mergeGroup(p.group);
 function setExplosion(value:number,attach=0){
 const t=T.MathUtils.clamp(value,0,1);
 for(const {group,base,offset,turn} of moving){const f=group.name==='shell'?T.MathUtils.smoothstep(t,0,.55):T.MathUtils.smoothstep(t,.12,1);group.position.copy(base).addScaledVector(offset,f);group.rotation.z=turn*f;}
 propeller.visible=attach>0;
 propeller.position.z-=.85*(1-attach);
 }
 function dispose(){root.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});Object.values(m).forEach(v=>v.dispose());labelMaterial.dispose();labelTexture.dispose()}
 return {root,setExplosion,dispose,materials:m,motor,propeller};
}
export type RCCarModel=ReturnType<typeof createRCCar>;
